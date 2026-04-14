from pydantic import BaseModel
from typing import List, Dict, Optional


class ProcessRequest(BaseModel):
    filename: str
    rows: List[Dict]  # parsed CSV rows
    protected_attributes: List[str]
    outcome_column: str


class MetricResult(BaseModel):
    attribute: str
    metric_name: str
    value: Optional[float] = None
    threshold: Optional[float] = None
    violated: Optional[bool] = None
    note: Optional[str] = None


class CorrectionResult(BaseModel):
    method: str  # 'reweighting' | 'resampling'
    attribute: str
    description: str
    rows_affected: int


class ProcessResponse(BaseModel):
    row_count: int
    protected_attributes: List[str]
    metrics: List[MetricResult]
    corrections: List[CorrectionResult]
    corrected_rows: List[Dict]