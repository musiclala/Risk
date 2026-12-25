from uuid import UUID

from django.core.management.base import BaseCommand, CommandError

from apps.catalog.sync import sync_categories


class Command(BaseCommand):
    help = "Выгрузка товаров из HTTP-сервиса 1С в локальную базу"

    def add_arguments(self, parser):
        parser.add_argument("--guid", type=str, help="GUID одной категории")
        parser.add_argument("--limit", type=int, help="Максимум категорий за прогон")

    def handle(self, *args, **options):
        guids = None
        if options.get("guid"):
            try:
                guids = [UUID(options["guid"])]
            except ValueError as exc:
                raise CommandError("Некорректный GUID") from exc
        run = sync_categories(guids=guids, limit=options.get("limit"))
        self.stdout.write(
            f"{run.status}: категорий ок={run.categories_ok} "
            f"ошибок={run.categories_failed} товаров={run.products_upserted}"
        )
        if run.log:
            self.stdout.write(run.log)
        if run.status == run.Status.FAILED:
            raise CommandError("Синк завершился с ошибкой")
