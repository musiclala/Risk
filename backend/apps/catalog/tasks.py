from celery import shared_task

from apps.catalog.sync import sync_categories


@shared_task
def sync_catalog_task(limit: int | None = None) -> int:
    run = sync_categories(limit=limit)
    return run.products_upserted
