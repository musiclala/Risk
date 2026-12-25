from django.db import migrations


def fill_search_text(apps, schema_editor):
    from apps.catalog.search import build_search_text

    Product = apps.get_model("catalog", "Product")
    for product in Product.objects.all().iterator():
        categories = " ".join(product.categories.values_list("name", flat=True))
        Product.objects.filter(pk=product.pk).update(
            search_text=build_search_text(
                product.name,
                product.vendor_code,
                product.barcode,
                product.manufacturer,
                categories,
            )
        )


class Migration(migrations.Migration):
    dependencies = [
        ("catalog", "0002_product_search_text"),
    ]

    operations = [
        migrations.RunPython(fill_search_text, migrations.RunPython.noop),
    ]
