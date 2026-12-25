from ninja import Router, Schema

from apps.core.services import check_database, check_redis

router = Router(tags=["system"])


class HealthResponse(Schema):
    status: str


class ReadyCheck(Schema):
    database: bool
    redis: bool


class ReadyResponse(Schema):
    status: str
    checks: ReadyCheck


@router.get("/health", response=HealthResponse)
def health(request) -> dict:
    """Процесс запущен. Используется Docker и оркестраторами."""
    return {"status": "ok"}


@router.get("/ready", response={200: ReadyResponse, 503: ReadyResponse})
def ready(request):
    """База и Redis, если он задан, отвечают на запросы."""
    db_ok = check_database()
    redis_ok = check_redis()
    payload = {
        "status": "ok" if db_ok and redis_ok else "degraded",
        "checks": {"database": db_ok, "redis": redis_ok},
    }
    return (200 if db_ok and redis_ok else 503, payload)
