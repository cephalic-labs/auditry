# services/detect.py

from __future__ import annotations

import io
from typing import Any, Dict, List, Tuple

import pandas as pd


PROTECTED_KEYWORDS = {
    'gender': ['gender', 'sex', 'male', 'female'],
    'race': ['race', 'ethnicity', 'ethnic', 'nationality'],
    'age': ['age', 'dob', 'birth_year', 'birth_date'],
    'disability': ['disability', 'disabled', 'handicap'],
    'name': ['name', 'first_name', 'last_name', 'full_name'],
}


def detect_protected_attributes(df: pd.DataFrame) -> List[Dict]:
    detections = []

    for col in df.columns:
        col_lower = col.lower()
        best_match = None

        for attribute, keywords in PROTECTED_KEYWORDS.items():
            for keyword in keywords:

                if col_lower == keyword:
                    score = 1.0
                elif keyword in col_lower:
                    score = 0.7
                else:
                    continue

                if not best_match or score > best_match["confidence"]:
                    best_match = {
                        "column": col,
                        "attribute": attribute,
                        "confidence": score,
                        "requires_confirmation": score < 0.8
                    }

        if best_match:
            detections.append(best_match)

    return detections


def load_csv_with_fallback(file: bytes) -> Tuple[pd.DataFrame, List[str]]:
    """
    Load CSV with encoding fallback (utf-8 → latin-1).
    """
    warnings: List[str] = []

    try:
        df = pd.read_csv(io.BytesIO(file), encoding="utf-8")
    except UnicodeDecodeError:
        df = pd.read_csv(io.BytesIO(file), encoding="latin-1")
        warnings.append("File encoding fallback: latin-1 used instead of utf-8.")

    return df, warnings


def normalize_headers(df: pd.DataFrame) -> Tuple[pd.DataFrame, List[str]]:
    """
    Normalize column headers:
    - strip whitespace
    - lowercase
    - replace spaces with underscores
    """
    warnings: List[str] = []

    original_columns = list(df.columns)

    df.columns = (
        df.columns
        .astype(str)
        .str.strip()
        .str.lower()
        .str.replace(r"\s+", "_", regex=True)
    )

    if original_columns != list(df.columns):
        warnings.append("Column headers were normalized (trimmed, lowercased, spaces replaced).")

    return df, warnings


def handle_missing_values(df: pd.DataFrame) -> Tuple[pd.DataFrame, List[str]]:
    """
    Fill missing values:
    - numeric → median
    - categorical → mode
    """
    warnings: List[str] = []

    for col in df.columns:
        missing_count = df[col].isnull().sum()

        if missing_count == 0:
            continue

        if pd.api.types.is_numeric_dtype(df[col]):
            median_value = df[col].median()
            df[col] = df[col].fillna(median_value)
            warnings.append(
                f"Missing values in '{col}' filled with median ({median_value}). Count: {missing_count}"
            )
        else:
            mode_series = df[col].mode()

            if not mode_series.empty:
                mode_value = mode_series[0]
                df[col] = df[col].fillna(mode_value)
                warnings.append(
                    f"Missing values in '{col}' filled with mode ('{mode_value}'). Count: {missing_count}"
                )
            else:
                warnings.append(
                    f"Column '{col}' has missing values but no mode could be determined."
                )

    return df, warnings


def detect_and_coerce_mixed_types(df: pd.DataFrame) -> Tuple[pd.DataFrame, List[str]]:
    """
    Detect mixed-type columns and attempt coercion.
    Flags warning if ambiguous.
    """
    warnings: List[str] = []

    for col in df.columns:
        if df[col].dtype == "object":
            coerced = pd.to_numeric(df[col], errors="coerce")

            non_null_original = df[col].notnull().sum()
            non_null_coerced = coerced.notnull().sum()

            # Mixed types → some values converted, some failed
            if 0 < non_null_coerced < non_null_original:
                warnings.append(f"Column '{col}' contains mixed types (partial numeric coercion).")

            # If majority numeric → convert
            if non_null_coerced > 0.7 * non_null_original:
                df[col] = coerced
                warnings.append(f"Column '{col}' coerced to numeric type.")

    return df, warnings


def clean_csv(file: bytes) -> Tuple[pd.DataFrame, List[str], List[Dict[str, Any]]]:
    """
    Main CSV ingestion pipeline.

    Steps:
    1. Load CSV with encoding fallback
    2. Normalize headers
    3. Handle missing values
    4. Detect and coerce mixed types
    5. Detect protected attributes

    Returns:
        Tuple of:
        - cleaned DataFrame
        - list of warning strings
        - list of protected attribute detection dicts
    """
    all_warnings: List[str] = []

    # 1. Load
    df, warnings = load_csv_with_fallback(file)
    all_warnings.extend(warnings)

    # 2. Normalize headers
    df, warnings = normalize_headers(df)
    all_warnings.extend(warnings)

    # 3. Handle missing values
    df, warnings = handle_missing_values(df)
    all_warnings.extend(warnings)

    # 4. Mixed-type detection
    df, warnings = detect_and_coerce_mixed_types(df)
    all_warnings.extend(warnings)

    detections = detect_protected_attributes(df)

    return df, all_warnings, detections