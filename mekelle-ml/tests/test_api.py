import pytest
from fastapi.testclient import TestClient

from app.core.config import Settings, get_settings
from app.main import app


@pytest.fixture
def client():
    app.dependency_overrides.clear()
    yield TestClient(app)
    app.dependency_overrides.clear()


def test_health(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_describe_endpoint(client):
    response = client.post("/api/v1/stats/describe", json={"values": [1, 2, 3, 4, 5]})
    assert response.status_code == 200
    assert response.json()["mean"] == 3


def test_proportion_ci_rejects_bad_counts(client):
    response = client.post(
        "/api/v1/stats/ci/proportion", json={"successes": 11, "trials": 10}
    )
    assert response.status_code == 422


def test_stats_error_becomes_422(client):
    response = client.post(
        "/api/v1/stats/test/poisson-rate",
        json={"count_a": 0, "exposure_a": 7, "count_b": 0, "exposure_b": 7},
    )
    assert response.status_code == 422
    assert "nothing to compare" in response.json()["detail"]


def test_ranking_endpoint(client):
    response = client.post(
        "/api/v1/ranking/authors",
        json={
            "authors": [
                {"id": "a", "articles": 5, "views": 500, "saves": 50, "comments": 10},
                {"id": "b", "articles": 1, "views": 10, "saves": 1, "comments": 0},
            ]
        },
    )
    assert response.status_code == 200
    assert response.json()[0]["id"] == "a"


def test_internal_key_required_when_configured(client):
    app.dependency_overrides[get_settings] = lambda: Settings(internal_api_key="secret")

    denied = client.post("/api/v1/stats/describe", json={"values": [1, 2]})
    assert denied.status_code == 401

    allowed = client.post(
        "/api/v1/stats/describe",
        json={"values": [1, 2]},
        headers={"X-Internal-Key": "secret"},
    )
    assert allowed.status_code == 200
