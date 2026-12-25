from django.db import migrations


def rebuild_search_text(apps, schema_editor):
    from apps.catalog.search import build_search_text

    Product = apps.get_model("catalog", "Product")
    batch = []
    for product in Product.objects.all().iterator():
        product.search_text = build_search_text(
            product.name,
            product.vendor_code,
            product.barcode,
            product.manufacturer,
        )
        batch.append(product)
        if len(batch) >= 400:
            Product.objects.bulk_update(batch, ["search_text"])
            batch = []
    if batch:
        Product.objects.bulk_update(batch, ["search_text"])


class Migration(migrations.Migration):
    dependencies = [
        ("catalog", "0003_fill_search_text"),
    ]

    operations = [
        migrations.RunPython(rebuild_search_text, migrations.RunPython.noop),
    ]
