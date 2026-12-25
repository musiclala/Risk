from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("cms", "0002_seed_pages"),
    ]

    operations = [
        migrations.CreateModel(
            name="SiteSettings",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("phone", models.CharField(blank=True, max_length=32, verbose_name="Телефон")),
                (
                    "email",
                    models.EmailField(
                        blank=True,
                        help_text="Показывается в подвале, только если заполнена.",
                        max_length=254,
                        verbose_name="Публичная почта",
                    ),
                ),
                (
                    "order_email",
                    models.EmailField(
                        blank=True,
                        help_text="Письма о заявках, звонках и обратной связи. Если пусто — адрес из окружения.",
                        max_length=254,
                        verbose_name="Почта для заявок",
                    ),
                ),
                ("whatsapp_url", models.URLField(blank=True, verbose_name="WhatsApp")),
                ("telegram_url", models.URLField(blank=True, verbose_name="Telegram")),
                ("metrika_id", models.CharField(blank=True, max_length=20, verbose_name="ID Яндекс.Метрики")),
                ("metrika_enabled", models.BooleanField(default=False, verbose_name="Включить Метрику")),
            ],
            options={
                "verbose_name": "Настройки сайта",
                "verbose_name_plural": "Настройки сайта",
            },
        ),
    ]
