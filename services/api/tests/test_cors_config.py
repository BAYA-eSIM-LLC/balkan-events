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
