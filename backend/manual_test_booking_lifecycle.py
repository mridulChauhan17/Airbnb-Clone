from datetime import date, timedelta
from uuid import uuid4

import jwt
from fastapi.testclient import TestClient

from app.main import app
from app.database import SessionLocal
from app.config import settings
from app.models import Booking, User

client = TestClient(app)


def create_account(role):
    email = f"{uuid4().hex}@example.com"

    response = client.post(
        "/api/auth/register",
        json={
            "full_name": f"Lifecycle {role.title()}",
            "email": email,
            "password": "TestPassword123!",
            "role": role,
        },
    )

    assert response.status_code == 201, response.text
    return response.json()["access_token"]


def headers(token):
    return {"Authorization": f"Bearer {token}"}


def create_listing(host_token):
    response = client.post(
        "/api/listings",
        headers=headers(host_token),
        json={
            "title": "Lifecycle Test Property",
            "description": "A property for testing reservation lifecycle operations.",
            "location": "Chandigarh",
            "country": "India",
            "price_per_night": 3000,
            "max_guests": 4,
            "bedrooms": 2,
            "beds": 2,
            "bathrooms": 1,
            "property_type": "Apartment",
            "amenities": [],
        },
    )

    assert response.status_code == 201, response.text
    return response.json()["id"]


def create_booking(guest_token, listing_id, check_in, check_out):
    response = client.post(
        "/api/bookings",
        headers=headers(guest_token),
        json={
            "listing_id": listing_id,
            "check_in": check_in.isoformat(),
            "check_out": check_out.isoformat(),
            "guests": 2,
        },
    )

    assert response.status_code == 201, response.text
    return response.json()["id"]


print("CREATING TEST ACCOUNTS")

host = create_account("host")
other_host = create_account("host")
guest = create_account("guest")
admin = create_account("guest")

admin_payload = jwt.decode(
    admin,
    settings.SECRET_KEY,
    algorithms=[settings.ALGORITHM],
)

admin_id = int(admin_payload["sub"])

with SessionLocal() as db:
    admin_user = db.get(User, admin_id)
    assert admin_user is not None
    admin_user.role = "admin"
    db.commit()

print("Accounts and temporary admin setup: PASSED")


print("\nCREATING TEST LISTING")

listing_id = create_listing(host)

print("Listing creation: PASSED")

today = date.today()


print("\nTEST 1: Host confirms pending reservation")

booking_id = create_booking(
    guest,
    listing_id,
    today + timedelta(days=30),
    today + timedelta(days=32),
)

response = client.post(
    f"/api/bookings/{booking_id}/confirm",
    headers=headers(host),
)

assert response.status_code == 200, response.text
assert response.json()["status"] == "confirmed"

print("Host confirmation: PASSED")


print("\nTEST 2: Another host cannot confirm reservation")

response = client.post(
    f"/api/bookings/{booking_id}/confirm",
    headers=headers(other_host),
)

assert response.status_code == 403

print("Host ownership protection: PASSED")


print("\nTEST 3: Guest cannot confirm reservation")

response = client.post(
    f"/api/bookings/{booking_id}/confirm",
    headers=headers(guest),
)

assert response.status_code == 403

print("Guest permission protection: PASSED")


print("\nTEST 4: Confirmed booking cannot be rejected")

response = client.post(
    f"/api/bookings/{booking_id}/reject",
    headers=headers(host),
)

assert response.status_code == 400

print("Invalid transition protection: PASSED")


print("\nTEST 5: Confirmed booking cannot complete before checkout")

response = client.post(
    f"/api/bookings/{booking_id}/complete",
    headers=headers(host),
)

assert response.status_code == 400

print("Early completion protection: PASSED")


print("\nTEST 6: Complete booking after checkout")

with SessionLocal() as db:
    booking = db.get(Booking, booking_id)

    # Change BOTH dates to the past while preserving check_out > check_in.
    booking.check_in = today - timedelta(days=3)
    booking.check_out = today - timedelta(days=1)

    db.commit()

response = client.post(
    f"/api/bookings/{booking_id}/complete",
    headers=headers(host),
)

assert response.status_code == 200, response.text
assert response.json()["status"] == "completed"

print("Booking completion: PASSED")


print("\nTEST 7: Guest can review completed booking")

response = client.post(
    "/api/reviews",
    headers=headers(guest),
    json={
        "booking_id": booking_id,
        "rating": 5,
        "comment": "Excellent stay and wonderful experience.",
    },
)

assert response.status_code == 201, response.text

print("Review after completion: PASSED")


print("\nTEST 8: Host rejects pending reservation")

reject_booking_id = create_booking(
    guest,
    listing_id,
    today + timedelta(days=40),
    today + timedelta(days=42),
)

response = client.post(
    f"/api/bookings/{reject_booking_id}/reject",
    headers=headers(host),
)

assert response.status_code == 200, response.text
assert response.json()["status"] == "cancelled"

print("Host rejection: PASSED")


print("\nTEST 9: Admin can view all host reservations")

response = client.get(
    "/api/bookings/host/reservations",
    headers=headers(admin),
)

assert response.status_code == 200, response.text

booking_ids = [
    item["id"]
    for item in response.json()
]

assert booking_id in booking_ids
assert reject_booking_id in booking_ids

print("Admin reservation access: PASSED")


print("\nALL BOOKING LIFECYCLE TESTS PASSED")
