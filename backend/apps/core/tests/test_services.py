import pytest

from apps.core.services import check_database, check_redis

pytestmark = pytest.mark.django_db


def test_check_database_ok():
    assert check_database() is True


def test_check_redis_skipped_when_eager(settings):
    settings.CELERY_TASK_ALWAYS_EAGER = True
    settings.REDIS_URL = "redis://127.0.0.1:1/0"
    assert check_redis() is True
