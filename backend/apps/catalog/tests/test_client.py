from uuid import uuid4

import pytest

from apps.catalog.brands import infer_manufacturer
from apps.catalog.client import OneCClient, OneCClientError
from apps.catalog.constants import parse_categories_file, should_skip_sync


def test_skip_sync_names():
    assert should_skip_sync("Не нужное")
    assert should_skip_sync("Основной ассортимент")
    assert should_skip_sync("Услуги ( наши )")
    assert should_skip_sync("остатки прошлых лет")
    assert not should_skip_sync("Штрих-корректор ручка")


def test_parse_categories_fixture_has_rows():
    rows = parse_categories_file()
    assert len(rows) == 277
    names = {name for name, _ in rows}
    assert "Штрих-корректор ручка" in names


def test_infer_manufacturer_from_name():
    assert infer_manufacturer("Штрих-корректор ручка 9 мл BRAUBERG MIX") == "Brauberg"
    assert infer_manufacturer("Ручка Attache эконом") == "Attache"
    assert infer_manufacturer("Карандаш", "Pilot") == "Pilot"
    assert infer_manufacturer("Без бренда") == ""
    assert infer_manufacturer("Корректирующий карандаш Koh-i-Noor 12 г") == "Koh-i-Noor"


class _FakeResponse:
    def __init__(self, body: bytes, status: int = 200):
        self._body = body
        self.status = status

    def read(self) -> bytes:
        return self._body

    def __enter__(self):
        return self

    def __exit__(self, *args):
        return False


def test_client_retries_then_succeeds():
    calls = {"n": 0}

    def opener(request, timeout=180):
        calls["n"] += 1
        if calls["n"] < 3:
            raise TimeoutError("slow")
        return _FakeResponse(b"[]")

    client = OneCClient(base_url="http://1c.test/ut/hs", retries=3, backoff=0, opener=opener)
    assert client.fetch_products(uuid4()) == []
    assert calls["n"] == 3


def test_client_does_not_retry_404():
    def opener_status(request, timeout=180):
        return _FakeResponse(b"", status=404)

    client = OneCClient(base_url="http://1c.test/ut/hs", retries=3, backoff=0, opener=opener_status)
    with pytest.raises(OneCClientError) as exc:
        client.fetch_products(uuid4())
    assert exc.value.status == 404
