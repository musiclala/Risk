import json

import pytest

from apps.catalog.parser import PayloadError, parse_guid, parse_products_payload


def test_parse_empty_array():
    assert parse_products_payload(b"[]") == []


def test_parse_word_array_from_old_1c():
    assert parse_products_payload('"Массив"') == []


def test_parse_double_serialized_items():
    inner = json.dumps({"id": "23a0c64e-7971-11ef-b2ab-c46e1f008c6b", "name": "Штрих"})
    payload = json.dumps([inner])
    items = parse_products_payload(payload)
    assert len(items) == 1
    assert items[0]["name"] == "Штрих"


def test_parse_plain_objects():
    payload = json.dumps([{"id": "23a0c64e-7971-11ef-b2ab-c46e1f008c6b", "name": "A"}])
    items = parse_products_payload(payload)
    assert items[0]["name"] == "A"


def test_parse_invalid_json():
    with pytest.raises(PayloadError):
        parse_products_payload("{not-json")


def test_parse_not_a_list():
    with pytest.raises(PayloadError):
        parse_products_payload('{"id": 1}')


def test_parse_broken_inner_string():
    with pytest.raises(PayloadError):
        parse_products_payload(json.dumps(["not-json-object"]))


def test_parse_guid_zero_is_none():
    assert parse_guid("00000000-0000-0000-0000-000000000000") is None
    assert parse_guid("") is None
    assert parse_guid("23a0c64e-7971-11ef-b2ab-c46e1f008c6b") is not None
