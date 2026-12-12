from datetime import date, timedelta
from uuid import uuid4

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def create_account(role):
    email = f"{role}_{uuid4().hex[:8]}@example.com"

    response = client.post(
        "/api/auth/register",
        json={
            "full_name": f"Booking Test {role.title()}",
            "email": email,
            "password": "StrongPassword123",
            "role": role,
        },
    )

    assert response.status_code == 201, response.text

    return {
        "Authorization": f"Bearer {response.json()['access_token']}"
    }


print("\nCreating test accounts...")

host_headers = create_account("host")
guest_headers = create_account("guest")
second_guest_headers = create_account("guest")
second_host_headers = create_account("host")

print("Account creation: PASSED")


listing_response = client.post(
    "/api/listings",
    headers=host_headers,
    json={
        "title": "Booking Test Beach House",
        "description": "A comfortable property for a relaxing beach holiday.",
        "location": "Goa",
        "country": "India",
        "price_per_night": "3000.00",
        "max_guests": 4,
        "bedrooms": 2,
        "beds": 2,
        "bathrooms": 2,
        "property_type": "House",
        "amenities": [],
    },
)

assert listing_response.status_code == 201, listing_response.text

listing_id = listing_response.json()["id"]

print("Test listing creation: PASSED")


check_in = date.today() + timedelta(days=30)
check_out = check_in + timedelta(days=3)

booking_data = {
    "listing_id": listing_id,
    "check_in": check_in.isoformat(),
    "check_out": check_out.isoformat(),
    "guests": 2,
}


print("\nTEST 1: Guest creates booking")

booking_response = client.post(
    "/api/bookings",
    headers=guest_headers,
    json=booking_data,
)

print("Status:", booking_response.status_code)
assert booking_response.status_code == 201, booking_response.text

booking = booking_response.json()
booking_id = booking["id"]

assert booking["total_nights"] == 3
assert float(booking["subtotal"]) == 9000.0
assert booking["status"] == "pending"

print("Booking creation and price calculation: PASSED")


print("\nTEST 2: Overlapping booking is rejected")

overlap_response = client.post(
    "/api/bookings",
    headers=second_guest_headers,
    json={
        **booking_data,
        "check_in": (check_in + timedelta(days=1)).isoformat(),
        "check_out": (check_out + timedelta(days=1)).isoformat(),
    },
)

print("Status:", overlap_response.status_code)
assert overlap_response.status_code == 409

print("Date conflict protection: PASSED")


print("\nTEST 3: Non-overlapping booking is allowed")

separate_response = client.post(
    "/api/bookings",
    headers=second_guest_headers,
    json={
        **booking_data,
        "check_in": check_out.isoformat(),
        "check_out": (check_out + timedelta(days=2)).isoformat(),
    },
)

print("Status:", separate_response.status_code)
assert separate_response.status_code == 201, separate_response.text

print("Non-overlapping booking: PASSED")


print("\nTEST 4: Guest booking history")

history_response = client.get(
    "/api/bookings/mine",
    headers=guest_headers,
)

assert history_response.status_code == 200
assert any(item["id"] == booking_id for item in history_response.json())

print("Guest booking history: PASSED")


print("\nTEST 5: Host reservation management")

reservations_response = client.get(
    "/api/bookings/host/reservations",
    headers=host_headers,
)

assert reservations_response.status_code == 200
assert any(item["id"] == booking_id for item in reservations_response.json())

print("Host reservations: PASSED")


print("\nTEST 6: Another host cannot view reservation list")

forbidden_reservations = client.get(
    "/api/bookings/host/reservations",
    headers=second_host_headers,
)

assert forbidden_reservations.status_code == 200
assert all(
    item["id"] != booking_id
    for item in forbidden_reservations.json()
)

print("Host reservation isolation: PASSED")


print("\nTEST 7: Guest cannot view another guest's booking")

forbidden_detail = client.get(
    f"/api/bookings/{booking_id}",
    headers=second_guest_headers,
)

print("Status:", forbidden_detail.status_code)
assert forbidden_detail.status_code == 403

print("Booking privacy: PASSED")


print("\nTEST 8: Host can view their reservation")

host_detail = client.get(
    f"/api/bookings/{booking_id}",
    headers=host_headers,
)

assert host_detail.status_code == 200

print("Host booking access: PASSED")


print("\nTEST 9: Guest cancels booking")

cancel_response = client.post(
    f"/api/bookings/{booking_id}/cancel",
    headers=guest_headers,
)

print("Status:", cancel_response.status_code)
assert cancel_response.status_code == 200
assert cancel_response.json()["status"] == "cancelled"

print("Booking cancellation: PASSED")


print("\nTEST 10: Cancelled dates become available")

replacement_response = client.post(
    "/api/bookings",
    headers=second_guest_headers,
    json=booking_data,
)

print("Status:", replacement_response.status_code)
assert replacement_response.status_code == 201, replacement_response.text

print("Cancelled dates released: PASSED")


print("\nALL BOOKING TESTS PASSED")
