from datetime import date, timedelta
from uuid import uuid4

from fastapi.testclient import TestClient
from sqlalchemy import select

from app.main import app
from app.database import SessionLocal
from app.models import Booking

client = TestClient(app)


def create_account(role):
    email = f"{uuid4().hex}@example.com"
    response = client.post(
        "/api/auth/register",
        json={
            "full_name": f"Test {role.title()}",
            "email": email,
            "password": "TestPassword123!",
            "role": role,
        },
    )
    assert response.status_code == 201, response.text
    return response.json()["access_token"]


def auth(token):
    return {"Authorization": f"Bearer {token}"}


print("Creating test accounts...")
host_token = create_account("host")
guest_token = create_account("guest")
other_guest_token = create_account("guest")
print("Accounts: PASSED")

print("\nCreating test listing...")
listing_response = client.post(
    "/api/listings",
    headers=auth(host_token),
    json={
        "title": "Review and Favorite Test Property",
        "description": "A comfortable property created for API integration testing.",
        "location": "Chandigarh",
        "country": "India",
        "price_per_night": 2500,
        "max_guests": 4,
        "bedrooms": 2,
        "beds": 2,
        "bathrooms": 1,
        "property_type": "Apartment",
        "amenities": [],
    },
)
assert listing_response.status_code == 201, listing_response.text
listing_id = listing_response.json()["id"]
print("Listing creation: PASSED")

future_date = date.today() + timedelta(days=30)


def create_booking(token, start, end):
    response = client.post(
        "/api/bookings",
        headers=auth(token),
        json={
            "listing_id": listing_id,
            "check_in": start.isoformat(),
            "check_out": end.isoformat(),
            "guests": 2,
        },
    )
    assert response.status_code == 201, response.text
    return response.json()["id"]


print("\nCreating completed-booking test data...")
completed_booking_id = create_booking(
    guest_token,
    future_date,
    future_date + timedelta(days=2),
)

with SessionLocal() as db:
    booking = db.get(Booking, completed_booking_id)
    booking.status = "completed"
    db.commit()

print("Completed booking prepared: PASSED")

print("\nTEST 1: Guest submits review")
review_response = client.post(
    "/api/reviews",
    headers=auth(guest_token),
    json={
        "booking_id": completed_booking_id,
        "rating": 5,
        "comment": "Excellent property and a wonderful stay.",
    },
)
print("Status:", review_response.status_code)
assert review_response.status_code == 201, review_response.text
print("Review creation: PASSED")

print("\nTEST 2: Duplicate review rejected")
duplicate_response = client.post(
    "/api/reviews",
    headers=auth(guest_token),
    json={
        "booking_id": completed_booking_id,
        "rating": 4,
        "comment": "Trying to submit another review.",
    },
)
print("Status:", duplicate_response.status_code)
assert duplicate_response.status_code == 409
print("Duplicate review protection: PASSED")

print("\nTEST 3: Another guest cannot review this booking")
other_response = client.post(
    "/api/reviews",
    headers=auth(other_guest_token),
    json={
        "booking_id": completed_booking_id,
        "rating": 5,
        "comment": "This should not be accepted.",
    },
)
print("Status:", other_response.status_code)
assert other_response.status_code == 403
print("Review ownership protection: PASSED")

print("\nTEST 4: Pending booking cannot be reviewed")
pending_booking_id = create_booking(
    guest_token,
    future_date + timedelta(days=5),
    future_date + timedelta(days=7),
)
pending_response = client.post(
    "/api/reviews",
    headers=auth(guest_token),
    json={
        "booking_id": pending_booking_id,
        "rating": 5,
        "comment": "This review should be rejected.",
    },
)
print("Status:", pending_response.status_code)
assert pending_response.status_code == 400
print("Completed-booking requirement: PASSED")

print("\nTEST 5: Retrieve listing reviews")
listing_reviews = client.get(f"/api/reviews/listing/{listing_id}")
assert listing_reviews.status_code == 200
assert any(
    review["booking_id"] == completed_booking_id
    for review in listing_reviews.json()
)
print("Listing reviews retrieval: PASSED")

print("\nTEST 6: Retrieve my reviews")
my_reviews = client.get(
    "/api/reviews/mine",
    headers=auth(guest_token),
)
assert my_reviews.status_code == 200
assert any(
    review["booking_id"] == completed_booking_id
    for review in my_reviews.json()
)
print("Personal review history: PASSED")

print("\nTEST 7: Add favorite")
favorite_response = client.post(
    f"/api/favorites/{listing_id}",
    headers=auth(guest_token),
)
print("Status:", favorite_response.status_code)
assert favorite_response.status_code == 201, favorite_response.text
print("Add favorite: PASSED")

print("\nTEST 8: Duplicate favorite rejected")
duplicate_favorite = client.post(
    f"/api/favorites/{listing_id}",
    headers=auth(guest_token),
)
print("Status:", duplicate_favorite.status_code)
assert duplicate_favorite.status_code == 409
print("Duplicate favorite protection: PASSED")

print("\nTEST 9: Retrieve favorites")
favorites = client.get(
    "/api/favorites",
    headers=auth(guest_token),
)
assert favorites.status_code == 200
assert any(item["listing_id"] == listing_id for item in favorites.json())
print("Favorite retrieval: PASSED")

print("\nTEST 10: Another user cannot remove this favorite")
other_remove = client.delete(
    f"/api/favorites/{listing_id}",
    headers=auth(other_guest_token),
)
print("Status:", other_remove.status_code)
assert other_remove.status_code == 404
print("Favorite ownership protection: PASSED")

print("\nTEST 11: Remove favorite")
remove_response = client.delete(
    f"/api/favorites/{listing_id}",
    headers=auth(guest_token),
)
print("Status:", remove_response.status_code)
assert remove_response.status_code == 200
print("Favorite removal: PASSED")

print("\nTEST 12: Verify favorite is removed")
remaining = client.get(
    "/api/favorites",
    headers=auth(guest_token),
)
assert remaining.status_code == 200
assert all(item["listing_id"] != listing_id for item in remaining.json())
print("Favorite removal verification: PASSED")

print("\nALL REVIEW AND FAVORITE TESTS PASSED")
