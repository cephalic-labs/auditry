import pandas as pd
import pytest

from services.metrics import demographic_parity_difference


def test_dp_range():
    df = pd.DataFrame({
        "gender": ["M"] * 50 + ["F"] * 50,
        "outcome": [1] * 25 + [0] * 25 + [1] * 25 + [0] * 25,
    })

    result = demographic_parity_difference(df, "gender", "outcome")

    assert -1 <= result["value"] <= 1


def test_biased_dataset_detected():
    df = pd.DataFrame({
        "gender": ["M"] * 100 + ["F"] * 100,
        "outcome": (
            [1] * 80 + [0] * 20 +
            [1] * 20 + [0] * 80
        ),
    })

    result = demographic_parity_difference(df, "gender", "outcome")

    assert result["violated"] is True
    assert result["value"] > 0.1


def test_balanced_dataset_passes():
    df = pd.DataFrame({
        "gender": ["M"] * 100 + ["F"] * 100,
        "outcome": (
            [1] * 50 + [0] * 50 +
            [1] * 50 + [0] * 50
        ),
    })

    result = demographic_parity_difference(df, "gender", "outcome")

    assert result["violated"] is False
    assert result["value"] <= 0.1


def test_single_group_error():
    df = pd.DataFrame({
        "gender": ["M"] * 100,
        "outcome": [1] * 100,
    })

    with pytest.raises(ValueError):
        demographic_parity_difference(df, "gender", "outcome")


def test_insufficient_data_flag():
    df = pd.DataFrame({
        "gender": ["M"] * 50 + ["F"] * 10,
        "outcome": [1] * 60,
    })

    result = demographic_parity_difference(df, "gender", "outcome")

    assert result["insufficient_data"] is True
    assert result["value"] is None