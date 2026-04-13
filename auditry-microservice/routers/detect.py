from fastapi import UploadFile , APIRouter
from services.detect import clean_csv

router = APIRouter()

@router.post("/detect")
async def detect(file: UploadFile):
    content = await file.read()

    df, warnings = clean_csv(content)

    return {
        "rows": df.to_dict(orient="records"),
        "warnings": warnings
    }