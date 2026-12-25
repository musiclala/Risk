from uuid import uuid4

import pytest

from apps.catalog.dump import dump_categories
from apps.catalog.models import Category, Product


@pytest.mark.django_db
def test_dump_writes_file_resumes_and_imports(tmp_path):
    category = Category.objects.create(
        guid=uuid4(), name="Стикеры", slug="stickers", skip_sync=False, is_visible=True
    )
    payload = {
        "id": str(uuid4()),
        "name": "Стикер Attache",
        "vendor_code": "S-1",
        "barcode": "",
        "description": "",
        "unit_code": "шт",
        "manufacturer": "Attache",
        "properties": None,
        "category_id": str(category.guid),
        "image_url": "",
        "weight": "0",
        "width": "0",
        "length": "0",
        "height": "0",
    }
    import json

    raw = json.dumps([json.dumps(payload)]).encode()
    calls = {"n": 0}

    class FakeClient:
        def fetch_raw(self, guid):
            calls["n"] += 1
            assert guid == category.guid
            return raw

    dest = tmp_path / "dump"
    first = dump_categories(dest=dest, client=FakeClient(), on_progress=lambda _: None)
    assert first["ok"] == 1
    assert first["products"] == 1
    assert calls["n"] == 1
    assert (dest / f"{category.guid}.json").read_bytes() == raw
    assert Product.objects.filter(vendor_code="S-1").exists()

    second = dump_categories(dest=dest, client=FakeClient(), resume=True, on_progress=lambda _: None)
    assert second["cached"] == 1
    assert calls["n"] == 1
    assert Product.objects.count() == 1
