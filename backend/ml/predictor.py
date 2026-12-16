import os
import json
import math
import threading
import joblib
import pandas as pd
import numpy as np

ARTIFACTS_DIR = os.path.join(os.path.dirname(__file__), "artifacts")
REQUIRED_ARTIFACTS = (
    "xgb_model.joblib",
    "iso_forest.joblib",
    "scaler.joblib",
    "shap_explainer.joblib",
    "feature_cols.joblib",
    "metrics.json",
    "sample_transactions.json",
)


def _safe_float(val, default: float = 0.0) -> float:
    if val is None:
        return default
    try:
        num = float(val)
        return default if math.isnan(num) or math.isinf(num) else num
    except (TypeError, ValueError):
        return default


class RiskPredictor:
    def __init__(self):
        self.xgb_model = None
        self.iso_forest = None
        self.scaler = None
        self.explainer = None
        self.feature_cols = None
        self.metrics = None
        self.sample_transactions = None
        self.scored_sample_transactions = None
        self._load_artifacts()

    def _load_artifacts(self):
        missing = [
            name for name in REQUIRED_ARTIFACTS
            if not os.path.exists(os.path.join(ARTIFACTS_DIR, name))
        ]
        if missing:
            print(f"[*] Missing model artifacts ({', '.join(missing)}). Running training pipeline...")
            from backend.ml.train import train_and_save_models
            train_and_save_models(cleanup=True)

        self.xgb_model = joblib.load(os.path.join(ARTIFACTS_DIR, "xgb_model.joblib"))
        self.iso_forest = joblib.load(os.path.join(ARTIFACTS_DIR, "iso_forest.joblib"))
        self.scaler = joblib.load(os.path.join(ARTIFACTS_DIR, "scaler.joblib"))
        self.explainer = joblib.load(os.path.join(ARTIFACTS_DIR, "shap_explainer.joblib"))
        self.feature_cols = joblib.load(os.path.join(ARTIFACTS_DIR, "feature_cols.joblib"))

        with open(os.path.join(ARTIFACTS_DIR, "metrics.json"), "r") as f:
            self.metrics = json.load(f)

        with open(os.path.join(ARTIFACTS_DIR, "sample_transactions.json"), "r") as f:
            self.sample_transactions = json.load(f)

        self.scored_sample_transactions = self.score_batch(self.sample_transactions)
        print("[+] RiskPredictor loaded all ML artifacts & metrics.")

    def _prepare_row(self, tx_data: dict) -> tuple:
        amount = _safe_float(tx_data.get("Amount"), 0.0)
        time_val = _safe_float(tx_data.get("Time"), 0.0)

        input_dict = dict(tx_data)
        if input_dict.get("scaled_amount") is None:
            input_dict["scaled_amount"] = (amount - 22.0) / 70.36
        if input_dict.get("scaled_time") is None:
            input_dict["scaled_time"] = (time_val - 84692.0) / 57369.0

        features = [_safe_float(input_dict.get(col), 0.0) for col in self.feature_cols]
        return features, amount, time_val

    def score_batch(self, transactions: list) -> list:
        """Scores a batch of transactions in a single vectorized pass."""
        if not transactions:
            return []

        rows = []
        meta = []
        for tx_data in transactions:
            features, amount, time_val = self._prepare_row(tx_data)
            rows.append(features)
            meta.append((tx_data, amount, time_val))

        X_input = pd.DataFrame(rows, columns=self.feature_cols)
        fraud_probs = self.xgb_model.predict_proba(X_input)[:, 1]
        iso_scores = self.iso_forest.decision_function(X_input)
        shap_matrix = self.explainer.shap_values(X_input)
        base_value = float(self.explainer.expected_value)

        results = []
        for idx, (tx_data, amount, time_val) in enumerate(meta):
            fraud_prob = float(fraud_probs[idx])
            iso_score = float(iso_scores[idx])
            is_anomaly = bool(iso_score < 0)

            if fraud_prob >= 0.75 or (fraud_prob >= 0.5 and is_anomaly):
                risk_level = "CRITICAL"
            elif fraud_prob >= 0.40 or is_anomaly:
                risk_level = "HIGH"
            elif fraud_prob >= 0.15:
                risk_level = "MEDIUM"
            else:
                risk_level = "LOW"

            row_feats = rows[idx]
            row_shaps = shap_matrix[idx]
            shap_breakdown = [
                {
                    "feature": col,
                    "value": float(val),
                    "shap_value": round(float(s_val), 4),
                }
                for col, val, s_val in zip(self.feature_cols, row_feats, row_shaps)
            ]
            shap_breakdown.sort(key=lambda x: abs(x["shap_value"]), reverse=True)

            tx_id_val = tx_data.get("tx_id")
            if not tx_id_val or not isinstance(tx_id_val, str) or tx_id_val.lower() == "none":
                tx_id_val = f"TX-{np.random.randint(100000, 999999)}"

            results.append({
                "tx_id": str(tx_id_val),
                "fraud_probability": round(fraud_prob, 4),
                "risk_score": int(round(fraud_prob * 100)),
                "risk_level": risk_level,
                "is_anomaly": is_anomaly,
                "anomaly_score": round(iso_score, 4),
                "amount": float(amount),
                "time": float(time_val),
                "base_value": round(base_value, 4),
                "shap_factors": shap_breakdown[:6],
                "ground_truth": int(_safe_float(tx_data.get("Class"), 0.0)),
            })

        return results

    def score_transaction(self, tx_data: dict) -> dict:
        """Scores a single transaction and returns risk metrics & SHAP explanations."""
        return self.score_batch([tx_data])[0]

# Global Singleton Predictor Instance
_predictor_instance = None
_predictor_lock = threading.Lock()

def get_predictor():
    global _predictor_instance
    if _predictor_instance is None:
        with _predictor_lock:
            if _predictor_instance is None:
                _predictor_instance = RiskPredictor()
    return _predictor_instance
