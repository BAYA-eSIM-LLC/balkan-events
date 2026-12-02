import pytest

from app.config import parse_cors_origins


def test_parse_cors_origins_trims_whitespace_and_trailing_slashes():
    assert parse_cors_origins(" https://balkanevents.org/ , https://admin.balkanevents.org ") == [
        "https://balkanevents.org",
        "https://admin.balkanevents.org",
    ]


def test_parse_cors_origins_ignores_empty_entries():
    assert parse_cors_origins("https://balkanevents.org, ,https://admin.balkanevents.org,") == [
        "https://balkanevents.org",
        "https://admin.balkanevents.org",
    ]


def test_parse_cors_origins_rejects_empty_allowlist():
    with pytest.raises(ValueError, match="CORS_ORIGINS must contain"):
        parse_cors_origins(" ,  , ")



def test_parse_cors_origins_accepts_legacy_wildcard_only():
    assert parse_cors_origins("*") == ["*"]


@pytest.mark.parametrize(
    "value",
    [
        "https://balkanevents.org/path",
        "ftp://balkanevents.org",
        "https://user:pass@balkanevents.org",
        "https://balkanevents.org?debug=1",
        "https://balkanevents.org#fragment",
        "https://balkanevents.org, *",
        "https://balkanevents.org:99999",
    ],
)
def test_parse_cors_origins_rejects_non_origin_values(value):
    with pytest.raises(ValueError, match="CORS_ORIGINS"):
        parse_cors_origins(value)
