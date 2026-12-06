"""Basic API tests for product-service."""


def test_health_needs_no_key(client):
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert data["service"] == "product-service"
