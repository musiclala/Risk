import pytest
from django.urls import reverse

pytestmark = pytest.mark.django_db


def test_health_returns_ok(client):
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_ready_ok_without_redis(client):
    response = client.get("/api/v1/ready")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["checks"]["database"] is True
    assert body["checks"]["redis"] is True


def test_ready_degraded_when_redis_down(client, monkeypatch):
    def _fail() -> bool:
        return False

    monkeypatch.setattr("apps.core.api.check_redis", _fail)
    response = client.get("/api/v1/ready")
    assert response.status_code == 503
    assert response.json()["status"] == "degraded"
    assert response.json()["checks"]["redis"] is False


def test_openapi_hidden_when_not_debug(client):
    response = client.get("/api/v1/docs")
    assert response.status_code == 404


def test_admin_login_page(client):
    url = reverse("admin:login")
    response = client.get(url)
    assert response.status_code == 200


def test_unknown_api_route_is_404(client):
    response = client.get("/api/v1/does-not-exist")
    assert response.status_code == 404
