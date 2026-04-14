from fastapi import APIRouter
from schemas.process import ProcessRequest, ProcessResponse

router = APIRouter()


@router.post("/process", response_model=ProcessResponse)
async def process_dataset(request: ProcessRequest):
    # TEMP MOCK RESPONSE (for Day 1)
    return {
        "row_count": len(request.rows),
        "protected_attributes": request.protected_attributes,
        "metrics": [],
        "corrections": [],
        "corrected_rows": request.rows
    }