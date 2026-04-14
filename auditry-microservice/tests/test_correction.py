import pandas as pd
import pytest

from services.correction import reweight_dataset, resampling_correction


def test_reweighting_basic():
    df = pd.DataFrame({
        "gender": ["M"] * 80 + ["F"] * 20,
        "outcome": [1] * 60 + [0] * 20 + [1] * 10 + [0] * 10
    })

    new_df, summary = reweight_dataset(df, "gender", "outcome")

    #  Column added
    assert "sample_weight" in new_df.columns

    #  No rows changed
    assert len(new_df) == len(df)

    #  Correct method label
    assert summary["method"] == "reweighting"


def test_weights_not_all_equal():
    df = pd.DataFrame({
        "gender": ["M"] * 80 + ["F"] * 20,
        "outcome": [1] * 60 + [0] * 20 + [1] * 10 + [0] * 10
    })

    new_df, _ = reweight_dataset(df, "gender", "outcome")

    #  Weights should differ across groups
    assert new_df["sample_weight"].nunique() > 1


# =========================================
# RESAMPLING TESTS (Task 3.7)
# =========================================

def test_resampling_basic():
    df = pd.DataFrame({
        "gender": ["male"] * 100 + ["female"] * 20,
        "outcome": [1] * 120
    })

    corrected_df, summary = resampling_correction(df, "gender", "outcome")

    #  Balanced subgroup counts
    assert summary["details"]["final_counts"]["male"] == \
           summary["details"]["final_counts"]["female"]

    #  Rows increased (oversampling happened)
    assert len(corrected_df) > len(df)

    #  Synthetic rows added
    assert summary["details"]["synthetic_rows_added"] > 0

    #  Method label correct
    assert summary["method"] == "resampling"


def test_resampling_no_positive_rows():
    df = pd.DataFrame({
        "gender": ["male", "female"],
        "outcome": [0, 0]
    })

    with pytest.raises(ValueError):
        resampling_correction(df, "gender", "outcome")


def test_resampling_single_group_error():
    df = pd.DataFrame({
        "gender": ["male"] * 50,
        "outcome": [1] * 50
    })

    with pytest.raises(ValueError):
        resampling_correction(df, "gender", "outcome")


def test_resampling_already_balanced():
    df = pd.DataFrame({
        "gender": ["male"] * 50 + ["female"] * 50,
        "outcome": [1] * 100
    })

    corrected_df, summary = resampling_correction(df, "gender", "outcome")

    #  No rows added
    assert summary["details"]["synthetic_rows_added"] == 0

    #  Dataset size unchanged
    assert len(corrected_df) == len(df)


# =========================================
# BONUS EDGE CASES (HIGH VALUE)
# =========================================

def test_reweighting_handles_zero_positive_group():
    df = pd.DataFrame({
        "gender": ["M"] * 50 + ["F"] * 50,
        "outcome": [1] * 50 + [0] * 50  # F has 0 positive rate
    })

    new_df, _ = reweight_dataset(df, "gender", "outcome")

    #  Should not crash and weights should exist
    assert "sample_weight" in new_df.columns


def test_resampling_multiple_groups():
    df = pd.DataFrame({
        "race": ["A"] * 50 + ["B"] * 30 + ["C"] * 10,
        "outcome": [1] * 90
    })

    corrected_df, summary = resampling_correction(df, "race", "outcome")

    final_counts = summary["details"]["final_counts"]

    #  All groups equal after resampling
    assert len(set(final_counts.values())) == 1