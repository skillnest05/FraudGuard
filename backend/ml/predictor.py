import os
import json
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

class RiskPredictor:
    def __init__(self):
        self.xgb_model = None
        self.iso_forest = None
        self.scaler = None
        self.explainer = None
        self.feature_cols = None
        self.metrics = None
        self.sample_transactions = None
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

        print("[+] RiskPredictor loaded all ML artifacts & metrics.")

    def score_transaction(self, tx_data: dict) -> dict:
        """Scores a single transaction and returns risk metrics & SHAP explanations."""
        # Convert to DataFrame
        input_dict = tx_data.copy()
        
        # Scale amount & time if raw amounts are passed
        amount = input_dict.get('Amount', 0.0)
        time_val = input_dict.get('Time', 0.0)
        
        if 'scaled_amount' not in input_dict or input_dict.get('scaled_amount') is None:
            # RobustScaler: median=22.0, IQR=70.36
            input_dict['scaled_amount'] = float((amount - 22.0) / 70.36)
            
        if 'scaled_time' not in input_dict or input_dict.get('scaled_time') is None:
            # RobustScaler: median=84692.0, IQR=57369.0
            input_dict['scaled_time'] = float((time_val - 84692.0) / 57369.0)
            
        # Build feature vector
        feat_vector = []
        for col in self.feature_cols:
            feat_vector.append(float(input_dict.get(col, 0.0)))
            
        X_input = pd.DataFrame([feat_vector], columns=self.feature_cols)

        # 1. Supervised XGBoost Probability
        fraud_prob = float(self.xgb_model.predict_proba(X_input)[0][1])

        # 2. Unsupervised Isolation Forest Anomaly Score
        # decision_function returns negative values for anomalies
        iso_score = float(self.iso_forest.decision_function(X_input)[0])
        is_anomaly = bool(self.iso_forest.predict(X_input)[0] == -1)

        # 3. Risk Classification
        if fraud_prob >= 0.75 or (fraud_prob >= 0.5 and is_anomaly):
            risk_level = "CRITICAL"
        elif fraud_prob >= 0.40 or is_anomaly:
            risk_level = "HIGH"
        elif fraud_prob >= 0.15:
            risk_level = "MEDIUM"
        else:
            risk_level = "LOW"

        # 4. SHAP Feature Attribution
        shap_values = self.explainer.shap_values(X_input)[0]
        base_value = float(self.explainer.expected_value)

        shap_breakdown = []
        for col, val in zip(self.feature_cols, shap_values):
            shap_breakdown.append({
                "feature": col,
                "value": float(X_input[col].iloc[0]),
                "shap_value": round(float(val), 4)
            })

        # Sort by absolute SHAP impact
        shap_breakdown = sorted(shap_breakdown, key=lambda x: abs(x["shap_value"]), reverse=True)

        tx_id_val = tx_data.get("tx_id")
        if not tx_id_val or not isinstance(tx_id_val, str) or str(tx_id_val).lower() == "none":
            tx_id_val = f"TX-{np.random.randint(100000, 999999)}"

        return {
            "tx_id": str(tx_id_val),
            "fraud_probability": round(fraud_prob, 4),
            "risk_score": int(round(fraud_prob * 100)),
            "risk_level": risk_level,
            "is_anomaly": is_anomaly,
            "anomaly_score": round(iso_score, 4),
            "amount": float(amount),
            "time": float(time_val),
            "base_value": round(base_value, 4),
            "shap_factors": shap_breakdown[:6],  # Top 6 risk factors
            "ground_truth": int(tx_data.get("Class", 0))
        }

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
