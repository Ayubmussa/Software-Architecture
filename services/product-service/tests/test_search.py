from app import main, search


def test_empty_elasticsearch_result_falls_back_to_sql(client, product, monkeypatch):
    # Elasticsearch is up but its index is empty/stale: the product must still be found.
    monkeypatch.setattr(main, "search_product_ids", lambda q, size=100: [])
    r = client.get("/api/products", params={"q": "lamp"}, headers={"X-Internal-Key": "test-internal-key"})
    assert r.status_code == 200
    assert [p["name"] for p in r.json()] == ["Desk lamp"]


def test_reindex_if_empty_skips_when_elasticsearch_is_down():
    assert search.index_count() is None
