from services.detect import clean_csv


def test_sample_csv():
    csv_data = b"""
    Age , Income , Gender
    25,50000,Male
    ,60000,Female
    30,,Male
    """

    df, warnings, detections = clean_csv(csv_data)

    # Basic checks
    assert df is not None
    assert isinstance(warnings, list)
    assert isinstance(detections, list)

    # Data cleaned (no missing values)
    assert df.isnull().sum().sum() == 0

    # Headers normalized
    assert "age" in df.columns
    assert "income" in df.columns

    # Detection works
    assert any(d["attribute"] == "age" for d in detections)


def test_protected_attribute_detection():
    csv_data = b"""
    Age,Applicant_Race,Income,Full_Name
    25,Asian,50000,John Doe
    30,White,60000,Jane Doe
    """

    df, warnings, detections = clean_csv(csv_data)

    # Convert to dict for easy lookup
    detected_columns = {d["column"]: d for d in detections}

    # Assertions
    assert "age" in detected_columns
    assert detected_columns["age"]["attribute"] == "age"
    assert detected_columns["age"]["confidence"] >= 0.8

    assert "applicant_race" in detected_columns
    assert detected_columns["applicant_race"]["attribute"] == "race"

    assert "full_name" in detected_columns
    assert detected_columns["full_name"]["attribute"] == "name"

def test_low_confidence_flag():
    csv_data = b"""
    user_age_years,income
    25,50000
    30,60000
    """

    df, warnings, detections = clean_csv(csv_data)

    age_detection = next(
        d for d in detections if d["column"] == "user_age_years"
    )

    assert age_detection["confidence"] < 1.0
    assert age_detection["requires_confirmation"] is True

def test_no_protected_attributes():
    csv_data = b"""
    income,score,account_balance
    50000,700,1000
    60000,720,2000
    """

    df, warnings, detections = clean_csv(csv_data)

    assert len(detections) == 0

