import os
os.environ.setdefault("SECRET_KEY", "staybnb-test-secret-key-at-least-32-bytes")

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.pool import StaticPool
from sqlalchemy.orm import sessionmaker

from app.main import app
from app.database import Base, get_db
from app import models  # noqa: F401 - register all SQLAlchemy models


@pytest.fixture()
def client():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )

    @event.listens_for(engine, "connect")
    def enable_foreign_keys(dbapi_connection, connection_record):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

    TestingSession = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    Base.metadata.create_all(bind=engine)

    def override_get_db():
        db = TestingSession()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=engine)
    engine.dispose()


def register(client, role="guest", email=None):
    import uuid
    email = email or f"{role}-{uuid.uuid4().hex}@example.com"
    response = client.post(
        "/api/auth/register",
        json={
            "full_name": f"Test {role.title()}",
            "email": email,
            "password": "StrongPassword123!",
            "role": role,
        },
    )
    assert response.status_code == 201, response.text
    return response.json()


def auth(token):
    return {"Authorization": f"Bearer {token}"}


def create_listing(client, host_token, **overrides):
    data = {
        "title": "A Beautiful Mountain Retreat",
        "description": "A spacious and comfortable property for relaxing holidays.",
        "location": "Manali",
        "country": "India",
        "price_per_night": 4500,
        "max_guests": 5,
        "bedrooms": 2,
        "beds": 3,
        "bathrooms": 2,
        "property_type": "Villa",
        "category": "Mountains",
        "amenities": [],
        "image_urls": ["https://example.com/staybnb-test.jpg"],
    }
    data.update(overrides)
    response = client.post("/api/listings", json=data, headers=auth(host_token))
    assert response.status_code == 201, response.text
    return response.json()
