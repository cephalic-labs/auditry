import pandas as pd
from services.correction import reweight_dataset


def test_reweighting_basic():
    df = pd.DataFrame({
        "gender": ["M"] * 80 + ["F"] * 20,
        "outcome": [1] * 60 + [0] * 20 + [1] * 10 + [0] * 10
    })

    new_df, summary = reweight_dataset(df, "gender", "outcome")

    assert "sample_weight" in new_df.columns
    assert len(new_df) == len(df)
    assert summary["method"] == "reweighting"


def test_weights_not_all_equal():
    df = pd.DataFrame({
        "gender": ["M"] * 80 + ["F"] * 20,
        "outcome": [1] * 60 + [0] * 20 + [1] * 10 + [0] * 10
    })

    new_df, _ = reweight_dataset(df, "gender", "outcome")

    assert new_df["sample_weight"].nunique() > 1