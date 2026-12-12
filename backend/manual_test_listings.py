from uuid import uuid4

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def create_account(role):
    email = f"{role}_{uuid4().hex[:8]}@example.com"
    password = "StrongPassword123"

    response = client.post(
        "/api/auth/register",
        json={
            "full_name": f"Test {role.title()}",
            "email": email,
            "password": password,
            "role": role,
        },
    )

    assert response.status_code == 201, response.text

    return {
        "Authorization": f"Bearer {response.json()['access_token']}"
    }


print("\nCreating test accounts...")
host_headers = create_account("host")
second_host_headers = create_account("host")
guest_headers = create_account("guest")
print("Test accounts: PASSED")


listing_data = {
    "title": "Beautiful Mountain Retreat",
    "description": "A spacious and comfortable mountain property for relaxing holidays.",
    "location": "Manali",
    "country": "India",
    "price_per_night": "4500.00",
    "max_guests": 5,
    "bedrooms": 2,
    "beds": 3,
    "bathrooms": 2,
    "property_type": "Villa",
    "amenities": [],
}


print("\nTEST 1: Host creates listing")
create_response = client.post(
    "/api/listings",
    json=listing_data,
    headers=host_headers,
)

print("Status:", create_response.status_code)
assert create_response.status_code == 201, create_response.text

listing = create_response.json()
listing_id = listing["id"]

assert listing["title"] == listing_data["title"]
print("Listing creation: PASSED")


print("\nTEST 2: Guest cannot create listing")
guest_create = client.post(
    "/api/listings",
    json=listing_data,
    headers=guest_headers,
)

print("Status:", guest_create.status_code)
assert guest_create.status_code == 403
print("Host-only creation: PASSED")


print("\nTEST 3: Public listing search")
search_response = client.get("/api/listings?location=Manali")

print("Status:", search_response.status_code)
assert search_response.status_code == 200
assert any(item["id"] == listing_id for item in search_response.json())
print("Public search: PASSED")


print("\nTEST 4: Listing detail")
detail_response = client.get(f"/api/listings/{listing_id}")

print("Status:", detail_response.status_code)
assert detail_response.status_code == 200
assert detail_response.json()["id"] == listing_id
print("Listing detail: PASSED")


print("\nTEST 5: Host sees own listings")
mine_response = client.get(
    "/api/listings/mine",
    headers=host_headers,
)

assert mine_response.status_code == 200
assert any(item["id"] == listing_id for item in mine_response.json())
print("Host listing management: PASSED")


print("\nTEST 6: Host updates own listing")
update_response = client.patch(
    f"/api/listings/{listing_id}",
    json={"price_per_night": "5000.00"},
    headers=host_headers,
)

print("Status:", update_response.status_code)
assert update_response.status_code == 200, update_response.text
assert float(update_response.json()["price_per_night"]) == 5000.0
print("Listing update: PASSED")


print("\nTEST 7: Another host cannot update listing")
forbidden_update = client.patch(
    f"/api/listings/{listing_id}",
    json={"title": "Unauthorized Update"},
    headers=second_host_headers,
)

print("Status:", forbidden_update.status_code)
assert forbidden_update.status_code == 403
print("Listing ownership protection: PASSED")


print("\nTEST 8: Invalid listing returns 404")
missing_response = client.get("/api/listings/999999")

print("Status:", missing_response.status_code)
assert missing_response.status_code == 404
print("Missing listing handling: PASSED")


print("\nTEST 9: Host deactivates listing")
delete_response = client.delete(
    f"/api/listings/{listing_id}",
    headers=host_headers,
)

print("Status:", delete_response.status_code)
assert delete_response.status_code == 200
print("Listing deactivation: PASSED")


print("\nTEST 10: Deactivated listing is hidden")
hidden_response = client.get(f"/api/listings/{listing_id}")

print("Status:", hidden_response.status_code)
assert hidden_response.status_code == 404
print("Inactive listing protection: PASSED")


print("\nALL LISTING TESTS PASSED")

