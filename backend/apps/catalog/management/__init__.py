from django.core.management.base import BaseCommand

from apps.catalog.sync import import_categories


class Command(BaseCommand):
    help = "Импорт дерева групп 1С из apps/catalog/data/categories.txt"

    def handle(self, *args, **options):
        created, updated = import_categories()
        self.stdout.write(self.style.SUCCESS(f"Категории: создано {created}, обновлено {updated}"))
