from fastapi import APIRouter
from schemas.process import ProcessRequest, ProcessResponse

import pandas as pd
from services.correction import resampling_correction
from services.metrics import compute_metrics

router = APIRouter()


@router.post("/process", response_model=ProcessResponse)
async def process_dataset(request: ProcessRequest):

    # ----------------------------
    # Step 1: Convert to DataFrame
    # ----------------------------
    df = pd.DataFrame(request.rows)

    corrections = []
    corrected_df = df.copy()

    # ----------------------------
    # Step 2: Apply resampling per attribute
    # ----------------------------
    for attribute in request.protected_attributes:
        try:
            corrected_df, summary = resampling_correction(
                corrected_df,
                attribute=attribute,
                outcome_column=request.outcome_column
            )

            corrections.append(summary)

        except Exception as e:
            # Don't break pipeline — just log/skip
            corrections.append({
                "method": "resampling",
                "attribute": attribute,
                "description": f"Skipped due to error: {str(e)}",
                "rows_affected": 0
            })

    # ----------------------------
    # Step 3: Compute metrics
    # ----------------------------
    # Using the original df for metric calculation (before corrections)
    metrics_results = compute_metrics(
        df,
        protected_attributes=request.protected_attributes,
        outcome_column=request.outcome_column
    )

    # ----------------------------
    # Step 4: Return response
    # ----------------------------
    return {
        "row_count": len(df),
        "protected_attributes": request.protected_attributes,
        "metrics": metrics_results,
        "corrections": corrections,
        "corrected_rows": corrected_df.to_dict(orient="records")
    }