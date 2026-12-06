import os
import tempfile

# Must be set before the app is imported: tests use a throwaway SQLite file and a known key.
_db = os.path.join(tempfile.mkdtemp(), "products.db")
os.environ["DATABASE_URL"] = f"sqlite:///{_db}"
os.environ["INTERNAL_API_KEY"] = "test-internal-key"
os.environ["ELASTICSEARCH_URL"] = "http://127.0.0.1:1"  # nothing listens: search falls back to SQL

import pytest
from fastapi.testclient import TestClient

from app import models
from app.database import Base, SessionLocal, engine
from app.main import app

KEY = {"X-Internal-Key": "test-internal-key"}


def as_user(user_id: str, role: str = "customer") -> dict:
    return {**KEY, "X-User-Id": user_id, "X-User-Role": role}


@pytest.fixture(autouse=True)
def fresh_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield


@pytest.fixture()
def client():
    return TestClient(app)


@pytest.fixture()
def product():
    with SessionLocal() as db:
        p = models.Product(name="Desk lamp", category="Home", price=20, stock=5)
        db.add(p)
        db.commit()
        return p.id
