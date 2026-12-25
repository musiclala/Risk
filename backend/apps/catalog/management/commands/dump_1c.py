from pathlib import Path
from uuid import UUID

from django.core.management.base import BaseCommand, CommandError

from apps.catalog.dump import default_dump_dir, dump_categories


class Command(BaseCommand):
    help = "Скачать ответы 1С GET /products/{guid} в файлы и (по умолчанию) загрузить в каталог"

    def add_arguments(self, parser):
        parser.add_argument("--out", type=str, help="Каталог для JSON-ответов")
        parser.add_argument("--guid", type=str, help="Одна категория")
        parser.add_argument("--limit", type=int)
        parser.add_argument("--no-resume", action="store_true", help="Перекачать даже если файл есть")
        parser.add_argument("--no-import", action="store_true", help="Только файлы, без записи в БД")

    def handle(self, *args, **options):
        dest = Path(options["out"]).expanduser() if options.get("out") else default_dump_dir()
        guids = None
        if options.get("guid"):
            try:
                guids = [UUID(options["guid"])]
            except ValueError as exc:
                raise CommandError("Некорректный GUID") from exc
        stats = dump_categories(
            dest=dest,
            guids=guids,
            limit=options.get("limit"),
            resume=not options["no_resume"],
            do_import=not options["no_import"],
            on_progress=lambda line: (self.stdout.write(line), self.stdout.flush()),
        )
        self.stdout.write(
            f"Готово: ок={stats['ok']} кэш={stats['cached']} "
            f"ошибок={stats['failed']} товаров={stats['products']} dir={dest}"
        )
        if stats["failed"] and not stats["ok"]:
            raise CommandError("Выгрузка не удалась")
