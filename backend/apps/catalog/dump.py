from __future__ import annotations

import json
import logging
from collections.abc import Callable
from pathlib import Path
from uuid import UUID

from django.conf import settings
from django.utils import timezone

from apps.catalog.client import OneCClient, OneCError
from apps.catalog.models import Category
from apps.catalog.parser import PayloadError, parse_products_payload
from apps.catalog.sync import upsert_product

logger = logging.getLogger(__name__)

Progress = Callable[[str], None]


def default_dump_dir() -> Path:
    return Path(settings.BASE_DIR) / "var" / "1c-dump"


def dump_categories(
    *,
    dest: Path | None = None,
    guids: list[UUID] | None = None,
    limit: int | None = None,
    resume: bool = True,
    do_import: bool = True,
    client: OneCClient | None = None,
    on_progress: Progress | None = None,
) -> dict:
    dest = dest or default_dump_dir()
    dest.mkdir(parents=True, exist_ok=True)
    qs = Category.objects.filter(skip_sync=False).order_by("name")
    if guids:
        qs = qs.filter(guid__in=guids)
    if limit is not None:
        qs = qs[:limit]
    client = client or OneCClient()
    stats = {"ok": 0, "failed": 0, "cached": 0, "products": 0}
    categories = list(qs)
    total = len(categories)
    for index, category in enumerate(categories, start=1):
        path = dest / f"{category.guid}.json"
        try:
            cached = resume and path.exists() and path.stat().st_size > 0
            if cached:
                raw = path.read_bytes()
                stats["cached"] += 1
            else:
                if on_progress:
                    on_progress(f"[{index}/{total}] GET {category.name}…")
                raw = client.fetch_raw(category.guid)
                path.write_bytes(raw)
            items = parse_products_payload(raw)
            imported = 0
            if do_import:
                for payload in items:
                    upsert_product(payload, category)
                    imported += 1
                category.synced_at = timezone.now()
                category.save(update_fields=["synced_at"])
            else:
                imported = len(items)
            stats["ok"] += 1
            stats["products"] += imported
            line = (
                f"[{index}/{total}] {'CACHE' if cached else 'GET'} {category.name}: "
                f"{len(items)} товаров → {path.name}"
            )
            _record(dest, category, path, len(items), len(raw), "ok", cached)
        except (OneCError, PayloadError, OSError) as exc:
            stats["failed"] += 1
            line = f"[{index}/{total}] FAIL {category.name}: {exc}"
            logger.exception("Dump failed for %s", category.guid)
            _record(dest, category, path, 0, 0, f"fail:{exc}", False)
        if on_progress:
            on_progress(line)
    summary = dest / "summary.json"
    summary.write_text(json.dumps(stats, ensure_ascii=False, indent=2), encoding="utf-8")
    return stats


def _record(
    dest: Path,
    category: Category,
    path: Path,
    count: int,
    size: int,
    status: str,
    cached: bool,
) -> None:
    row = {
        "guid": str(category.guid),
        "name": category.name,
        "file": path.name,
        "products": count,
        "bytes": size,
        "status": status,
        "cached": cached,
    }
    with (dest / "manifest.jsonl").open("a", encoding="utf-8") as handle:
        handle.write(json.dumps(row, ensure_ascii=False) + "\n")
