from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any

class TransactionInput(BaseModel):
    tx_id: Optional[str] = None
    Amount: float = Field(..., description="Transaction amount in USD")
    Time: Optional[float] = 0.0
    V1: Optional[float] = 0.0
    V2: Optional[float] = 0.0
    V3: Optional[float] = 0.0
    V4: Optional[float] = 0.0
    V5: Optional[float] = 0.0
    V6: Optional[float] = 0.0
    V7: Optional[float] = 0.0
    V8: Optional[float] = 0.0
    V9: Optional[float] = 0.0
    V10: Optional[float] = 0.0
    V11: Optional[float] = 0.0
    V12: Optional[float] = 0.0
    V13: Optional[float] = 0.0
    V14: Optional[float] = 0.0
    V15: Optional[float] = 0.0
    V16: Optional[float] = 0.0
    V17: Optional[float] = 0.0
    V18: Optional[float] = 0.0
    V19: Optional[float] = 0.0
    V20: Optional[float] = 0.0
    V21: Optional[float] = 0.0
    V22: Optional[float] = 0.0
    V23: Optional[float] = 0.0
    V24: Optional[float] = 0.0
    V25: Optional[float] = 0.0
    V26: Optional[float] = 0.0
    V27: Optional[float] = 0.0
    V28: Optional[float] = 0.0
    Class: Optional[int] = 0

class ShapFactor(BaseModel):
    feature: str
    value: float
    shap_value: float

class TransactionScoreResponse(BaseModel):
    tx_id: str
    fraud_probability: float
    risk_score: int
    risk_level: str
    is_anomaly: bool
    anomaly_score: float
    amount: float
    time: float
    base_value: float
    shap_factors: List[ShapFactor]
    ground_truth: int

class AnalystActionInput(BaseModel):
    tx_id: str
    action: str = Field(..., description="BLOCK_CARD, FREEZE_ACCOUNT, FLAG_FALSE_POSITIVE, APPROVE")
    notes: Optional[str] = ""
