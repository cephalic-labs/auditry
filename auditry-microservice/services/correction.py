import pandas as pd
from typing import Tuple, Dict, Any

def resampling_correction(
    df: pd.DataFrame,
    attribute: str,
    outcome_column: str
) -> Tuple[pd.DataFrame, Dict[str, Any]]:
    """
    Oversample underrepresented subgroups in the positive outcome class.

    Returns:
        corrected_df
        diff_summary
    """

    # Copy to avoid mutation
    df = df.copy()

    # ----------------------------
    # Step 1: Filter positive class
    # ----------------------------
    positive_df = df[df[outcome_column] == 1]

    if positive_df.empty:
        raise ValueError("No positive outcome rows found for resampling.")

    # ----------------------------
    # Step 2: Count per subgroup
    # ----------------------------
    subgroup_counts = positive_df[attribute].value_counts().to_dict()

    if len(subgroup_counts) < 2:
        raise ValueError("Resampling requires at least 2 subgroups.")

    # ----------------------------
    # Step 3: Target count (max)
    # ----------------------------
    target_count = max(subgroup_counts.values())

    synthetic_rows = []

    final_counts = {}

    # ----------------------------
    # Step 4: Oversample
    # ----------------------------
    for group, count in subgroup_counts.items():

        group_df = positive_df[positive_df[attribute] == group]

        if count < target_count:
            needed = target_count - count

            sampled = group_df.sample(
                n=needed,
                replace=True,
                random_state=42
            )

            synthetic_rows.append(sampled)

            final_counts[group] = target_count
        else:
            final_counts[group] = count

    # ----------------------------
    # Step 5: Combine data
    # ----------------------------
    if synthetic_rows:
        synthetic_df = pd.concat(synthetic_rows, ignore_index=True)
        corrected_df = pd.concat([df, synthetic_df], ignore_index=True)
    else:
        corrected_df = df.copy()

    # ----------------------------
    # Step 6: Diff summary
    # ----------------------------
    total_added = sum(final_counts[g] - subgroup_counts[g] for g in subgroup_counts)

    diff_summary = {
        "method": "resampling",
        "attribute": attribute,
        "description": f"Oversampled underrepresented groups in positive class for '{attribute}'",
        "rows_affected": int(total_added),
        "details": {
            "original_counts": subgroup_counts,
            "final_counts": final_counts,
            "synthetic_rows_added": int(total_added)
        }
    }

    return corrected_df, diff_summary


# =========================
# HELPERS
# =========================

def _ensure_binary(series: pd.Series) -> pd.Series:
    """
    Convert outcome column to binary (0/1).
    Handles bool, categorical, or string values.
    """
    if series.dtype == bool:
        return series.astype(int)

    if series.nunique() == 2:
        return pd.factorize(series)[0]

    # If already numeric but not strictly 0/1, assume it's valid
    return series


def _compute_group_positive_rates(
    df: pd.DataFrame,
    attribute: str,
    outcome_column: str
) -> pd.Series:
    """
    Compute P(Y=1 | group)
    """
    return df.groupby(attribute)[outcome_column].mean()


# =========================
# CORE FUNCTION
# =========================

def reweight_dataset(
    df: pd.DataFrame,
    attribute: str,
    outcome_column: str
) -> Tuple[pd.DataFrame, Dict[str, Any]]:
    """
    Apply sample reweighting based on subgroup representation.

    Logic:
    - Compute overall positive outcome rate
    - Compute subgroup positive rates
    - Assign weight = overall_rate / group_rate

    IMPORTANT:
    - Does NOT modify original feature values
    - Only adds 'sample_weight' column
    """

    df = df.copy()

    # =========================
    # Ensure binary outcome
    # =========================

    df[outcome_column] = _ensure_binary(df[outcome_column])

    # =========================
    # Compute rates
    # =========================

    overall_rate = df[outcome_column].mean()

    group_rates = _compute_group_positive_rates(
        df, attribute, outcome_column
    )

    # =========================
    # Compute weights
    # =========================

    def compute_weight(group):
        rate = group_rates.get(group, None)

        # Edge case: missing or zero rate
        if rate is None or rate == 0:
            return 1.0

        return float(overall_rate / rate)

    df["sample_weight"] = df[attribute].apply(compute_weight)

    # =========================
    # Build summary (for API/UI)
    # =========================

    group_counts = df[attribute].value_counts().to_dict()

    summary = {
        "method": "reweighting",
        "attribute": attribute,
        "description": (
            "Added a 'sample_weight' column to rebalance subgroup representation "
            "based on their share of the positive outcome class. "
            "Underrepresented groups are up-weighted, overrepresented groups are down-weighted. "
            "No original data values were modified."
        ),
        "rows_affected": int(len(df)),
        "group_distribution": group_counts,
        "overall_positive_rate": float(overall_rate),
        "group_positive_rates": {
            str(k): float(v) for k, v in group_rates.items()
        }
    }

    return df, summary


# =========================
# MULTI-ATTRIBUTE SUPPORT (OPTIONAL BUT STRONG)
# =========================

def apply_reweighting(
    df: pd.DataFrame,
    protected_attributes: list[str],
    outcome_column: str
):
    """
    Apply reweighting for multiple attributes.
    Combines weights multiplicatively.

    Example:
    weight = weight_gender * weight_race
    """

    df = df.copy()
    df["sample_weight"] = 1.0

    summaries = []

    for attr in protected_attributes:
        temp_df, summary = reweight_dataset(df, attr, outcome_column)

        # Multiply weights (important for multiple attributes)
        df["sample_weight"] *= temp_df["sample_weight"]

        summaries.append(summary)

    return df, summaries