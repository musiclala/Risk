# ООО «Риск» — интернет-магазин

Витрина канцелярии и оргтехники. Покупатель собирает корзину и отправляет заявку, оплату на сайте нет.

Репозиторий состоит из двух частей:

- `backend/` — Django 5, Django Ninja (`/api/v1/`), Celery, админка
- `frontend/` — Next.js 15, Tailwind

Каталог синхронизируется с HTTP-сервисом 1С. Тексты страниц, контакты и Метрика задаются в админке.

## Требования

- Python 3.12
- Node.js 22
- Docker и Docker Compose — для полного стека

## Быстрый старт в Docker

```bash
cp .env.example .env
# задайте DJANGO_SECRET_KEY
docker compose up --build
```

- Витрина: http://localhost:3000
- Проверка API: http://localhost:8000/api/v1/health
- Админка: http://localhost:8000/admin/

Суперпользователь:

```bash
docker compose exec api python manage.py createsuperuser
```

`DATABASE_URL` в `.env.example` для Docker не нужен: Compose поднимает Postgres сам.

## Локальный запуск API без Docker

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
export DJANGO_SETTINGS_MODULE=config.settings.development
export DJANGO_SECRET_KEY=dev-local
python manage.py migrate
python manage.py runserver
```

Без `DATABASE_URL` API использует SQLite.

Витрина:

```bash
cd frontend
npm ci
npm run dev
```

## Тесты

```bash
cd backend && pytest
cd frontend && npm test -- --run
```

CI в `.github/workflows/ci.yml` гоняет pytest, lint, vitest и сборку Next.js.

## Синхронизация 1С

В `.env` укажите `ONEC_BASE_URL`, `ONEC_USER` и `ONEC_PASSWORD`. Затем:

```bash
cd backend
python manage.py migrate
python manage.py import_categories
python manage.py sync_1c --guid <guid-категории>
# полная выгрузка видимых групп занимает много времени:
# python manage.py sync_1c
```

Группы «Не нужное», «Основной ассортимент», «Услуги» и «остатки прошлых лет» в синхронизацию не входят.

Список категорий лежит в `backend/apps/catalog/data/categories.txt`.

## Что не хранится в репозитории

Файл `.env`, база SQLite, загруженные изображения и дампы ответов 1С остаются только на машине разработчика.
