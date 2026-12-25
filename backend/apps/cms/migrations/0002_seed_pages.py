from django.db import migrations


PAGES = (
    ("about", "О компании"),
    ("delivery", "Доставка"),
    ("contacts", "Контакты"),
    ("privacy", "Политика обработки персональных данных"),
    ("consent", "Согласие на обработку персональных данных"),
    ("requisites", "Реквизиты"),
)


def seed(apps, schema_editor):
    Page = apps.get_model("cms", "Page")
    for slug, title in PAGES:
        Page.objects.get_or_create(slug=slug, defaults={"title": title, "body": ""})


class Migration(migrations.Migration):
    dependencies = [
        ("cms", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(seed, migrations.RunPython.noop),
    ]
