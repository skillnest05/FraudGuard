import os
import sys
import json
import joblib
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import RobustScaler
from sklearn.ensemble import IsolationForest
from sklearn.metrics import (
    precision_recall_curve,
    roc_curve,
    auc,
    classification_report,
    confusion_matrix,
    average_precision_score
)
from xgboost import XGBClassifier
import shap

from backend.data.fetch_data import fetch_creditcard_dataset

ARTIFACTS_DIR = os.path.join(os.path.dirname(__file__), "artifacts")
os.makedirs(ARTIFACTS_DIR, exist_ok=True)

def train_and_save_models(cleanup: bool = False):
    # 1. Fetch / Load Real Dataset
    csv_path = fetch_creditcard_dataset()
    df = pd.read_csv(csv_path)
    
    # Drop any incomplete or NaN rows
    df = df.dropna().copy()
    df['Class'] = df['Class'].astype(int)
    
    print("[*] Dataset loaded successfully and cleaned.")
    print(f"[*] Total Clean Rows: {len(df):,}")
    print(f"[*] Fraud Cases: {df['Class'].sum():,} ({df['Class'].mean()*100:.3f}%)")
    
    # 2. Preprocessing
    scaler = RobustScaler()
    df['scaled_amount'] = scaler.fit_transform(df['Amount'].values.reshape(-1, 1))
    df['scaled_time'] = scaler.fit_transform(df['Time'].values.reshape(-1, 1))
    
    # Feature columns order
    feature_cols = [col for col in df.columns if col not in ['Time', 'Amount', 'Class']]
    X = df[feature_cols]
    y = df['Class']
    
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    print(f"[*] Train set: {len(X_train):,} samples, Test set: {len(X_test):,} samples.")
    
    # 3. Train Supervised XGBoost Model
    scale_pos_weight = (len(y_train) - sum(y_train)) / sum(y_train)
    print(f"[*] Calculated XGBoost scale_pos_weight: {scale_pos_weight:.2f}")
    
    xgb_model = XGBClassifier(
        n_estimators=150,
        max_depth=5,
        learning_rate=0.08,
        scale_pos_weight=scale_pos_weight,
        random_state=42,
        eval_metric="logloss",
        n_jobs=-1
    )
    
    print("[*] Training XGBoost model on real transactions...")
    xgb_model.fit(X_train, y_train)
    
    # 4. Train Unsupervised Isolation Forest Model for Anomaly Detection
    print("[*] Training Isolation Forest for anomaly detection...")
    iso_forest = IsolationForest(
        n_estimators=100,
        contamination=0.002,
        random_state=42,
        n_jobs=-1
    )
    # Fit on normal transactions in training set
    iso_forest.fit(X_train[y_train == 0])
    
    # 5. Evaluate XGBoost Performance
    y_pred_proba = xgb_model.predict_proba(X_test)[:, 1]
    y_pred = (y_pred_proba >= 0.5).astype(int)
    
    precision_pts, recall_pts, _ = precision_recall_curve(y_test, y_pred_proba)
    pr_auc = average_precision_score(y_test, y_pred_proba)
    
    fpr, tpr, _ = roc_curve(y_test, y_pred_proba)
    roc_auc = auc(fpr, tpr)
    
    cm = confusion_matrix(y_test, y_pred).tolist()
    
    print(f"[+] Model Evaluation Complete:")
    print(f"    - PR-AUC:  {pr_auc:.4f}")
    print(f"    - ROC-AUC: {roc_auc:.4f}")
    print(f"    - Confusion Matrix (TN, FP, FN, TP): {cm}")
    
    # Feature Importance
    feature_importances = dict(zip(feature_cols, xgb_model.feature_importances_.tolist()))
    sorted_importance = sorted(feature_importances.items(), key=lambda x: x[1], reverse=True)
    
    # 6. Initialize SHAP Explainer
    print("[*] Building SHAP TreeExplainer...")
    explainer = shap.TreeExplainer(xgb_model)
    
    # 7. Downsample ROC / PR points for UI plotting
    sample_indices_roc = np.linspace(0, len(fpr) - 1, 50, dtype=int)
    roc_curve_data = [{"fpr": round(float(fpr[i]), 4), "tpr": round(float(tpr[i]), 4)} for i in sample_indices_roc]
    
    sample_indices_pr = np.linspace(0, len(precision_pts) - 1, 50, dtype=int)
    pr_curve_data = [{"precision": round(float(precision_pts[i]), 4), "recall": round(float(recall_pts[i]), 4)} for i in sample_indices_pr]
    
    # Save Metrics & Configuration
    metrics = {
        "pr_auc": round(float(pr_auc), 4),
        "roc_auc": round(float(roc_auc), 4),
        "total_test_samples": int(len(y_test)),
        "total_test_fraud": int(y_test.sum()),
        "confusion_matrix": cm,
        "feature_importances": dict(sorted_importance[:15]),
        "roc_curve": roc_curve_data,
        "pr_curve": pr_curve_data
    }
    
    with open(os.path.join(ARTIFACTS_DIR, "metrics.json"), "w") as f:
        json.dump(metrics, f, indent=2)
        
    # Save test sample dataset for instant API streaming and UI testing (including 200 real transactions with fraud mix)
    fraud_samples = df[df['Class'] == 1].sample(n=min(50, df['Class'].sum()), random_state=42)
    normal_samples = df[df['Class'] == 0].sample(n=150, random_state=42)
    test_stream_df = pd.concat([fraud_samples, normal_samples]).sample(frac=1, random_state=42)
    
    test_stream_list = []
    for idx, row in test_stream_df.iterrows():
        tx_dict = row.to_dict()
        tx_dict['tx_id'] = f"TX-{int(idx):06d}"
        test_stream_list.append(tx_dict)
        
    with open(os.path.join(ARTIFACTS_DIR, "sample_transactions.json"), "w") as f:
        json.dump(test_stream_list, f, indent=2)
        
    # Save model artifacts
    joblib.dump(xgb_model, os.path.join(ARTIFACTS_DIR, "xgb_model.joblib"))
    joblib.dump(iso_forest, os.path.join(ARTIFACTS_DIR, "iso_forest.joblib"))
    joblib.dump(scaler, os.path.join(ARTIFACTS_DIR, "scaler.joblib"))
    joblib.dump(explainer, os.path.join(ARTIFACTS_DIR, "shap_explainer.joblib"))
    joblib.dump(feature_cols, os.path.join(ARTIFACTS_DIR, "feature_cols.joblib"))
    
    print(f"[+] All artifacts successfully saved to: {ARTIFACTS_DIR}")

    if cleanup and os.path.exists(csv_path):
        os.remove(csv_path)
        print(f"[*] Cleaned up temporary dataset file: {csv_path}")

if __name__ == "__main__":
    cleanup_flag = "--cleanup" in sys.argv or os.getenv("CLEANUP_DATASET") == "1"
    train_and_save_models(cleanup=cleanup_flag)
