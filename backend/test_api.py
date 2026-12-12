from datetime import date, timedelta
from decimal import Decimal

from sqlalchemy import select

from app.models import Booking
from app.database import get_db
from conftest import register, auth, create_listing


def test_auth_registration_duplicate_login_and_profile(client):
    email = "auth-test@example.com"
    first = register(client, "guest", email)
    assert first["user"]["email"] == email
    assert "password_hash" not in first["user"]

    duplicate = client.post("/api/auth/register", json={
        "full_name": "Test Guest", "email": email,
        "password": "StrongPassword123!", "role": "guest",
    })
    assert duplicate.status_code == 409

    login = client.post("/api/auth/login", data={
        "username": email, "password": "StrongPassword123!",
    })
    assert login.status_code == 200
    token = login.json()["access_token"]

    bad_login = client.post("/api/auth/login", data={
        "username": email, "password": "WrongPassword123!",
    })
    assert bad_login.status_code == 401

    profile = client.get("/api/auth/me", headers=auth(token))
    assert profile.status_code == 200
    assert profile.json()["email"] == email
    assert client.get("/api/auth/me").status_code == 401


def test_listing_create_search_detail_update_and_permissions(client):
    host = register(client, "host")
    other_host = register(client, "host")
    guest = register(client, "guest")
    listing = create_listing(client, host["access_token"])

    assert listing["title"] == "A Beautiful Mountain Retreat"
    assert len(listing["images"]) == 1

    search = client.get("/api/listings?location=Manali")
    assert search.status_code == 200
    assert any(item["id"] == listing["id"] for item in search.json())

    detail = client.get(f"/api/listings/{listing['id']}")
    assert detail.status_code == 200

    mine = client.get("/api/listings/mine", headers=auth(host["access_token"]))
    assert mine.status_code == 200
    assert any(item["id"] == listing["id"] for item in mine.json())

    guest_create = client.post(
        "/api/listings",
        headers=auth(guest["access_token"]),
        json={
            "title": "Unauthorized Property",
            "description": "This property should not be created by a guest.",
            "location": "Goa", "country": "India", "price_per_night": 1000,
            "property_type": "House", "category": "Beachfront",
        },
    )
    assert guest_create.status_code == 403

    updated = client.patch(
        f"/api/listings/{listing['id']}",
        headers=auth(host["access_token"]),
        json={"price_per_night": 5000},
    )
    assert updated.status_code == 200
    assert Decimal(str(updated.json()["price_per_night"])) == Decimal("5000.00")

    forbidden = client.patch(
        f"/api/listings/{listing['id']}",
        headers=auth(other_host["access_token"]),
        json={"title": "Unauthorized Change"},
    )
    assert forbidden.status_code == 403

    deactivated = client.delete(
        f"/api/listings/{listing['id']}",
        headers=auth(host["access_token"]),
    )
    assert deactivated.status_code == 200
    assert client.get(f"/api/listings/{listing['id']}").status_code == 404


def test_booking_pricing_overlap_cancel_and_availability(client):
    host = register(client, "host")
    guest = register(client, "guest")
    second_guest = register(client, "guest")
    listing = create_listing(client, host["access_token"])

    check_in = date.today() + timedelta(days=40)
    check_out = check_in + timedelta(days=3)
    payload = {
        "listing_id": listing["id"],
        "check_in": check_in.isoformat(),
        "check_out": check_out.isoformat(),
        "guests": 2,
    }

    created = client.post("/api/bookings", headers=auth(guest["access_token"]), json=payload)
    assert created.status_code == 201, created.text
    booking = created.json()
    assert booking["total_nights"] == 3
    assert Decimal(str(booking["subtotal"])) == Decimal("13500.00")
    assert booking["status"] == "pending"

    overlap = client.post("/api/bookings", headers=auth(second_guest["access_token"]), json={
        **payload,
        "check_in": (check_in + timedelta(days=1)).isoformat(),
        "check_out": (check_out + timedelta(days=1)).isoformat(),
    })
    assert overlap.status_code == 409

    host_reservations = client.get(
        "/api/bookings/host/reservations",
        headers=auth(host["access_token"]),
    )
    assert host_reservations.status_code == 200
    assert any(item["id"] == booking["id"] for item in host_reservations.json())

    guest_history = client.get("/api/bookings/mine", headers=auth(guest["access_token"]))
    assert guest_history.status_code == 200
    assert any(item["id"] == booking["id"] for item in guest_history.json())

    wrong_owner = client.get(
        f"/api/bookings/{booking['id']}",
        headers=auth(second_guest["access_token"]),
    )
    assert wrong_owner.status_code == 403

    cancelled = client.post(
        f"/api/bookings/{booking['id']}/cancel",
        headers=auth(guest["access_token"]),
    )
    assert cancelled.status_code == 200
    assert cancelled.json()["status"] == "cancelled"

    replacement = client.post(
        "/api/bookings",
        headers=auth(second_guest["access_token"]),
        json=payload,
    )
    assert replacement.status_code == 201


def test_host_booking_lifecycle_and_review(client):
    host = register(client, "host")
    guest = register(client, "guest")
    listing = create_listing(client, host["access_token"])

    start = date.today() + timedelta(days=50)
    end = start + timedelta(days=2)
    booking_response = client.post(
        "/api/bookings",
        headers=auth(guest["access_token"]),
        json={
            "listing_id": listing["id"],
            "check_in": start.isoformat(),
            "check_out": end.isoformat(),
            "guests": 2,
        },
    )
    assert booking_response.status_code == 201, booking_response.text
    booking_id = booking_response.json()["id"]

    confirmed = client.post(
        f"/api/bookings/{booking_id}/confirm",
        headers=auth(host["access_token"]),
    )
    assert confirmed.status_code == 200
    assert confirmed.json()["status"] == "confirmed"

    early_complete = client.post(
        f"/api/bookings/{booking_id}/complete",
        headers=auth(host["access_token"]),
    )
    assert early_complete.status_code == 400

    # Set dates to the past in the isolated test DB to exercise completion.
    override = client.app.dependency_overrides[get_db]
    db_generator = override()
    db = next(db_generator)
    try:
        booking = db.get(Booking, booking_id)
        booking.check_in = date.today() - timedelta(days=3)
        booking.check_out = date.today() - timedelta(days=1)
        db.commit()
    finally:
        try:
            next(db_generator)
        except StopIteration:
            pass

    completed = client.post(
        f"/api/bookings/{booking_id}/complete",
        headers=auth(host["access_token"]),
    )
    assert completed.status_code == 200
    assert completed.json()["status"] == "completed"

    review = client.post(
        "/api/reviews",
        headers=auth(guest["access_token"]),
        json={
            "booking_id": booking_id,
            "rating": 5,
            "comment": "Excellent stay and wonderful experience.",
        },
    )
    assert review.status_code == 201, review.text

    duplicate = client.post(
        "/api/reviews",
        headers=auth(guest["access_token"]),
        json={
            "booking_id": booking_id,
            "rating": 4,
            "comment": "Duplicate review attempt.",
        },
    )
    assert duplicate.status_code == 409

    reviews = client.get(f"/api/reviews/listing/{listing['id']}")
    assert reviews.status_code == 200
    assert any(item["booking_id"] == booking_id for item in reviews.json())


def test_favorites_add_list_duplicate_and_remove(client):
    host = register(client, "host")
    guest = register(client, "guest")
    other_guest = register(client, "guest")
    listing = create_listing(client, host["access_token"])
    listing_id = listing["id"]

    added = client.post(f"/api/favorites/{listing_id}", headers=auth(guest["access_token"]))
    assert added.status_code == 201

    duplicate = client.post(f"/api/favorites/{listing_id}", headers=auth(guest["access_token"]))
    assert duplicate.status_code == 409

    favorites = client.get("/api/favorites", headers=auth(guest["access_token"]))
    assert favorites.status_code == 200
    assert any(item["listing_id"] == listing_id for item in favorites.json())

    forbidden_remove = client.delete(
        f"/api/favorites/{listing_id}",
        headers=auth(other_guest["access_token"]),
    )
    assert forbidden_remove.status_code == 404

    removed = client.delete(f"/api/favorites/{listing_id}", headers=auth(guest["access_token"]))
    assert removed.status_code == 200

    remaining = client.get("/api/favorites", headers=auth(guest["access_token"]))
    assert all(item["listing_id"] != listing_id for item in remaining.json())
