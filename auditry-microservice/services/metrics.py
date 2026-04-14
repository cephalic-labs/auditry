import pandas as pd
import numpy as np
from typing import List, Dict, Any, Optional

from fairlearn.metrics import MetricFrame, equalized_odds_difference


# =========================
# CONSTANTS
# =========================

THRESHOLDS = {
    "demographic_parity_difference": 0.1,
    "equalized_odds_difference": 0.1,
    "disparate_impact_ratio_lower": 0.8,
    "disparate_impact_ratio_upper": 1.25,
}

MIN_GROUP_SIZE = 30


# =========================
# HELPERS
# =========================

def _ensure_binary(series: pd.Series) -> pd.Series:
    """
    Convert outcome column to binary (0/1).
    Handles common formats like yes/no, true/false, etc.
    """
    if series.dtype == bool:
        return series.astype(int)

    if series.nunique() == 2:
        return pd.factorize(series)[0]

    return series


def _has_sufficient_data(df: pd.DataFrame, attribute: str) -> bool:
    """
    Check if all subgroups have at least MIN_GROUP_SIZE samples.
    """
    counts = df[attribute].value_counts()
    return (counts >= MIN_GROUP_SIZE).all()


def _check_violation(metric_name: str, value: Optional[float]) -> Optional[bool]:
    """
    Determine if metric violates threshold.
    """
    if value is None:
        return None

    if metric_name == "disparate_impact_ratio":
        return value < THRESHOLDS["disparate_impact_ratio_lower"] or value > THRESHOLDS["disparate_impact_ratio_upper"]

    return abs(value) > THRESHOLDS[metric_name]


# =========================
# METRIC FUNCTIONS
# =========================

def _demographic_parity_difference(
    df: pd.DataFrame,
    attribute: str,
    outcome_column: str
) -> float:
    """
    Difference in positive outcome rates across groups.
    """
    y = _ensure_binary(df[outcome_column])

    mf = MetricFrame(
        metrics=lambda y_true, y_pred: np.mean(y_pred),
        y_true=y,
        y_pred=y,
        sensitive_features=df[attribute]
    )

    return float(mf.difference())


def demographic_parity_difference(
    df: pd.DataFrame,
    attribute: str,
    outcome_column: str
) -> Dict[str, Any]:
    """
    Compute demographic parity difference for a single protected attribute.

    Raises ValueError if the attribute contains fewer than two groups.
    Returns an insufficient-data flag when any group is below MIN_GROUP_SIZE.
    """
    if attribute not in df.columns:
        raise ValueError(f"Attribute column '{attribute}' not found in dataframe")

    if outcome_column not in df.columns:
        raise ValueError(f"Outcome column '{outcome_column}' not found in dataframe")

    if df[attribute].nunique(dropna=False) < 2:
        raise ValueError("Demographic parity requires at least two groups")

    if not _has_sufficient_data(df, attribute):
        return {
            "attribute": attribute,
            "metric_name": "demographic_parity_difference",
            "value": None,
            "threshold": THRESHOLDS["demographic_parity_difference"],
            "violated": None,
            "insufficient_data": True,
            "note": "insufficient_data",
        }

    dp = _demographic_parity_difference(df, attribute, outcome_column)

    return {
        "attribute": attribute,
        "metric_name": "demographic_parity_difference",
        "value": dp,
        "threshold": THRESHOLDS["demographic_parity_difference"],
        "violated": _check_violation("demographic_parity_difference", dp),
        "insufficient_data": False,
        "note": None,
    }


def _equalized_odds_difference(
    df: pd.DataFrame,
    attribute: str,
    outcome_column: str
) -> float:
    """
    Equalized odds difference using fairlearn built-in function.
    """
    y = _ensure_binary(df[outcome_column])

    return float(
        equalized_odds_difference(
            y_true=y,
            y_pred=y,
            sensitive_features=df[attribute]
        )
    )


def _disparate_impact_ratio(
    df: pd.DataFrame,
    attribute: str,
    outcome_column: str
) -> Optional[float]:
    """
    Ratio of minimum to maximum positive outcome rates across groups.
    """
    grouped = df.groupby(attribute)[outcome_column].mean()

    if len(grouped) < 2:
        return None

    max_rate = grouped.max()
    min_rate = grouped.min()

    if max_rate == 0:
        return None

    return float(min_rate / max_rate)


# =========================
# MAIN ENTRY FUNCTION
# =========================

def compute_metrics(
    df: pd.DataFrame,
    protected_attributes: List[str],
    outcome_column: str
) -> List[Dict[str, Any]]:
    """
    Compute all fairness metrics for given attributes.
    Returns structured list of metric results.
    """

    results: List[Dict[str, Any]] = []

    for attr in protected_attributes:

        # 🚨 Check subgroup size
        if not _has_sufficient_data(df, attr):
            results.append({
                "attribute": attr,
                "metric_name": "all",
                "value": None,
                "threshold": None,
                "violated": None,
                "note": "insufficient_data"
            })
            continue

        # =====================
        # Demographic Parity
        # =====================
        dp = _demographic_parity_difference(df, attr, outcome_column)

        results.append({
            "attribute": attr,
            "metric_name": "demographic_parity_difference",
            "value": dp,
            "threshold": THRESHOLDS["demographic_parity_difference"],
            "violated": _check_violation("demographic_parity_difference", dp),
            "note": None
        })

        # =====================
        # Equalized Odds
        # =====================
        eo = _equalized_odds_difference(df, attr, outcome_column)

        results.append({
            "attribute": attr,
            "metric_name": "equalized_odds_difference",
            "value": eo,
            "threshold": THRESHOLDS["equalized_odds_difference"],
            "violated": _check_violation("equalized_odds_difference", eo),
            "note": None
        })

        # =====================
        # Disparate Impact
        # =====================
        di = _disparate_impact_ratio(df, attr, outcome_column)

        results.append({
            "attribute": attr,
            "metric_name": "disparate_impact_ratio",
            "value": di,
            "threshold": THRESHOLDS["disparate_impact_ratio_lower"],
            "violated": _check_violation("disparate_impact_ratio", di),
            "note": None if di is not None else "invalid_ratio"
        })

    return results