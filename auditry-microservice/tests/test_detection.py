from services.detect import clean_csv


def test_sample_csv():
    with open("../data/sample.csv", "rb") as f:
        df, warnings = clean_csv(f.read())

    # Assertions (this makes it a real test)
    assert df is not None
    assert len(df) > 0
    assert isinstance(warnings, list)