import io
import json
import asyncio
import random
import pandas as pd
import numpy as np
from fastapi import APIRouter, HTTPException, Query, UploadFile, File, Request
from fastapi.responses import StreamingResponse, Response
from typing import List, Optional

from backend.app.schemas import TransactionInput, TransactionScoreResponse, AnalystActionInput
from backend.ml.predictor import get_predictor

router = APIRouter(prefix="/api")

# Memory store for recent actions taken by analysts
ANALYST_ACTIONS = {}

@router.get("/health")
def health_check():
    return {"status": "HEALTHY", "system": "FraudGuard Risk Engine v1.0", "version": "1.0.0"}

@router.post("/score", response_model=TransactionScoreResponse)
def score_transaction(tx_input: TransactionInput):
    """Scores a single transaction in real-time."""
    try:
        predictor = get_predictor()
        result = predictor.score_transaction(tx_input.model_dump())
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/transactions")
def get_sample_transactions(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    risk_filter: Optional[str] = None
):
    """Paginated list of pre-scored real credit card transactions."""
    try:
        predictor = get_predictor()
        raw_samples = predictor.sample_transactions
        
        scored_samples = []
        for sample in raw_samples:
            scored = predictor.score_transaction(sample)
            tx_id = scored["tx_id"]
            if tx_id in ANALYST_ACTIONS:
                scored["analyst_action"] = ANALYST_ACTIONS[tx_id]
            else:
                scored["analyst_action"] = None
                
            if risk_filter and scored["risk_level"].upper() != risk_filter.upper():
                continue
            scored_samples.append(scored)
            
        total = len(scored_samples)
        start_idx = (page - 1) * limit
        end_idx = start_idx + limit
        
        return {
            "page": page,
            "limit": limit,
            "total": total,
            "transactions": scored_samples[start_idx:end_idx]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/analytics")
def get_model_analytics():
    """Model evaluation metrics."""
    try:
        predictor = get_predictor()
        return predictor.metrics
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/action")
def record_analyst_action(action_input: AnalystActionInput):
    """Record manual analyst risk mitigation action."""
    ANALYST_ACTIONS[action_input.tx_id] = {
        "action": action_input.action,
        "notes": action_input.notes
    }
    return {
        "status": "SUCCESS",
        "tx_id": action_input.tx_id,
        "recorded_action": action_input.action
    }

@router.post("/upload-batch")
async def upload_batch_file(file: UploadFile = File(...)):
    """Upload CSV or JSON batch transaction file to test and audit model performance on external company data."""
    filename = file.filename.lower()
    if not (filename.endswith(".csv") or filename.endswith(".json")):
        raise HTTPException(status_code=400, detail="Only .csv and .json files are supported.")
        
    # Enforce maximum 10MB upload limit to prevent memory exhaustion DoS
    MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024
    contents = await file.read()
    if len(contents) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(status_code=413, detail="File size exceeds maximum allowed threshold of 10MB.")
        
    try:
        if filename.endswith(".csv"):
            df = pd.read_csv(io.BytesIO(contents))
        else:
            df = pd.read_json(io.BytesIO(contents))
            
        if df.empty:
            raise HTTPException(status_code=400, detail="Uploaded file is empty.")
            
        # Standardize ground truth column if present
        label_col = None
        for col_name in ['Class', 'is_fraud', 'label', 'fraud', 'ground_truth']:
            if col_name in df.columns:
                label_col = col_name
                break
                
        predictor = get_predictor()
        scored_results = []
        
        y_true = []
        y_pred = []
        
        for idx, row in df.iterrows():
            row_dict = row.to_dict()
            if 'tx_id' not in row_dict:
                row_dict['tx_id'] = f"BATCH-{int(idx)+1:04d}"
                
            scored = predictor.score_transaction(row_dict)
            scored_results.append(scored)
            
            if label_col:
                actual_label = int(row_dict[label_col])
                pred_label = 1 if scored['risk_level'] in ['CRITICAL', 'HIGH'] else 0
                y_true.append(actual_label)
                y_pred.append(pred_label)
                
        # Batch Audit Metrics calculation
        total_count = len(scored_results)
        critical_count = sum(1 for r in scored_results if r['risk_level'] == 'CRITICAL')
        high_count = sum(1 for r in scored_results if r['risk_level'] == 'HIGH')
        med_count = sum(1 for r in scored_results if r['risk_level'] == 'MEDIUM')
        low_count = sum(1 for r in scored_results if r['risk_level'] == 'LOW')
        anomaly_count = sum(1 for r in scored_results if r['is_anomaly'])
        
        audit_metrics = None
        if y_true:
            tn = sum(1 for yt, yp in zip(y_true, y_pred) if yt == 0 and yp == 0)
            fp = sum(1 for yt, yp in zip(y_true, y_pred) if yt == 0 and yp == 1)
            fn = sum(1 for yt, yp in zip(y_true, y_pred) if yt == 1 and yp == 0)
            tp = sum(1 for yt, yp in zip(y_true, y_pred) if yt == 1 and yp == 1)
            
            precision = tp / (tp + fp) if (tp + fp) > 0 else 0.0
            recall = tp / (tp + fn) if (tp + fn) > 0 else 0.0
            accuracy = (tp + tn) / total_count if total_count > 0 else 0.0
            f1 = (2 * precision * recall) / (precision + recall) if (precision + recall) > 0 else 0.0
            
            audit_metrics = {
                "ground_truth_evaluated": True,
                "confusion_matrix": [[tn, fp], [fn, tp]],
                "accuracy": round(accuracy, 4),
                "precision": round(precision, 4),
                "recall": round(recall, 4),
                "f1_score": round(f1, 4),
                "actual_fraud_count": sum(y_true)
            }

        return {
            "status": "SUCCESS",
            "filename": file.filename,
            "total_scored": total_count,
            "risk_counts": {
                "CRITICAL": critical_count,
                "HIGH": high_count,
                "MEDIUM": med_count,
                "LOW": low_count,
                "ANOMALIES": anomaly_count
            },
            "audit_metrics": audit_metrics,
            "transactions": scored_results
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing batch file: {str(e)}")

@router.get("/download-template")
def download_sample_template():
    """Generates a sample CSV template for company testing."""
    predictor = get_predictor()
    samples = predictor.sample_transactions[:10]
    df = pd.DataFrame(samples)
    
    csv_buffer = io.StringIO()
    df.to_csv(csv_buffer, index=False)
    
    return Response(
        content=csv_buffer.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=fraudguard_company_test_template.csv"}
    )

@router.get("/stream")
async def stream_transactions(request: Request):
    """Server-Sent Events (SSE) stream delivering real credit card transactions scored in real time."""
    async def event_generator():
        predictor = get_predictor()
        samples = predictor.sample_transactions
        
        index = 0
        while True:
            if await request.is_disconnected():
                break

            raw_tx = samples[index % len(samples)].copy()
            raw_tx["tx_id"] = f"TX-LIVE-{random.randint(100000, 999999)}"
            raw_tx["Time"] = raw_tx.get("Time", 0) + (index * 2)
            
            scored = predictor.score_transaction(raw_tx)
            
            payload = json.dumps(scored)
            yield f"data: {payload}\n\n"
            
            index += 1
            await asyncio.sleep(2.5)
            
    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
