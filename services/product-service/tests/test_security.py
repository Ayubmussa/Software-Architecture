"""Access rules: only the gateway may call, and only a review's author (or an admin) may change it."""
from conftest import KEY, as_user


def review_body(**extra):
    return {"author_id": "u1", "author_name": "Sam", "rating": 5, "comment": "Great", **extra}


def test_calls_without_the_internal_key_are_refused(client, product):
    assert client.get("/api/products").status_code == 401
    assert client.get(f"/api/products/{product}").status_code == 401
    assert client.post("/api/products/reserve", json={"items": [{"productId": product, "quantity": 1}]}).status_code == 401
    assert client.delete(f"/api/products/{product}").status_code == 401


def test_a_wrong_key_is_refused(client):
    assert client.get("/api/products", headers={"X-Internal-Key": "guess"}).status_code == 401


def test_calls_with_the_key_work(client, product):
    assert client.get("/api/products", headers=KEY).status_code == 200
    assert client.get(f"/api/products/{product}", headers=KEY).json()["name"] == "Desk lamp"


def test_only_the_author_can_edit_or_delete_a_review(client, product):
    created = client.post(f"/api/products/{product}/reviews", json=review_body(), headers=as_user("u1"))
    assert created.status_code == 201
    rid = created.json()["id"]
    url = f"/api/products/{product}/reviews/{rid}"

    stranger = as_user("u2")
    assert client.put(url, json={"rating": 1, "comment": "bad"}, headers=stranger).status_code == 403
    assert client.delete(url, headers=stranger).status_code == 403
    # The old escape hatches no longer do anything.
    assert client.delete(url + "?force=true", headers=stranger).status_code == 403
    assert client.delete(url + "?author_name=Sam", headers=stranger).status_code == 403
    assert client.delete(url, headers=KEY).status_code == 403

    assert client.put(url, json={"rating": 4, "comment": "Fine"}, headers=as_user("u1")).json()["rating"] == 4
    assert client.delete(url, headers=as_user("u1")).status_code == 204


def test_an_admin_can_remove_any_review(client, product):
    rid = client.post(f"/api/products/{product}/reviews", json=review_body(), headers=as_user("u1")).json()["id"]
    assert client.delete(f"/api/products/{product}/reviews/{rid}", headers=as_user("a1", "admin")).status_code == 204


def test_one_helpful_vote_per_signed_in_user(client, product):
    rid = client.post(f"/api/products/{product}/reviews", json=review_body(), headers=as_user("u1")).json()["id"]
    url = f"/api/products/{product}/reviews/{rid}/helpful"
    assert client.post(url, headers=KEY).status_code == 400  # nobody signed in
    assert client.post(url, headers=as_user("u2")).json()["helpful_votes"] == 1
    assert client.post(url, headers=as_user("u2")).status_code == 409
    assert client.post(url, headers=as_user("u3")).json()["helpful_votes"] == 2


def test_stock_is_reserved_and_never_goes_negative(client, product):
    body = {"items": [{"productId": product, "quantity": 5}]}
    assert client.post("/api/products/reserve", json=body, headers=KEY).status_code == 200
    assert client.post("/api/products/reserve", json=body, headers=KEY).status_code == 409
    assert client.get(f"/api/products/{product}", headers=KEY).json()["stock"] == 0
    assert client.post("/api/products/release", json=body, headers=KEY).status_code == 200
    assert client.get(f"/api/products/{product}", headers=KEY).json()["stock"] == 5
