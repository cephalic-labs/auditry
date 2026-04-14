import pandas as pd
from services.metrics import compute_metrics


def test_metrics_basic():
    df = pd.DataFrame({
        "gender": ["M"] * 40 + ["F"] * 40,
        "outcome": [1] * 30 + [0] * 10 + [0] * 30 + [1] * 10
    })

    results = compute_metrics(df, ["gender"], "outcome")

    assert isinstance(results, list)
    assert len(results) == 3  # 3 metrics


def test_insufficient_data():
    df = pd.DataFrame({
        "gender": ["M"] * 10 + ["F"] * 10,
        "outcome": [1, 0] * 10
    })

    results = compute_metrics(df, ["gender"], "outcome")

    assert results[0]["note"] == "insufficient_data"


def test_disparate_impact_range():
    df = pd.DataFrame({
        "gender": ["M"] * 50 + ["F"] * 50,
        "outcome": [1] * 40 + [0] * 10 + [1] * 20 + [0] * 30
    })

    results = compute_metrics(df, ["gender"], "outcome")

    di = [r for r in results if r["metric_name"] == "disparate_impact_ratio"][0]

    assert di["value"] is not None
    assert di["value"] >= 0