import logging

from django.conf import settings
from django.db import connection

logger = logging.getLogger(__name__)


def check_database() -> bool:
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
            cursor.fetchone()
        return True
    except Exception:
        logger.exception("Database readiness check failed")
        return False


def check_redis() -> bool:
    """В тестах и при пустом URL Redis не проверяется, иначе выполняется PING."""
    url = getattr(settings, "REDIS_URL", "") or ""
    if not url or getattr(settings, "CELERY_TASK_ALWAYS_EAGER", False):
        return True
    try:
        import redis

        client = redis.from_url(url, socket_connect_timeout=1, socket_timeout=1)
        return client.ping() is True
    except Exception:
        logger.exception("Redis readiness check failed")
        return False
