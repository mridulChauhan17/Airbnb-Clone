from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)

email = "staybnb_test@example.com"
password = "StrongPassword123"

print("\nTEST 1: User Registration")

register_response = client.post(
    "/api/auth/register",
    json={
        "full_name": "Staybnb Test User",
        "email": email,
        "password": password,
        "role": "guest",
    },
)

print("Status:", register_response.status_code)
print("Response:", register_response.json())

assert register_response.status_code == 201
registration_data = register_response.json()
assert "access_token" in registration_data
assert registration_data["user"]["email"] == email
assert "password_hash" not in registration_data["user"]

print("Registration: PASSED")


print("\nTEST 2: Duplicate Registration")

duplicate_response = client.post(
    "/api/auth/register",
    json={
        "full_name": "Staybnb Test User",
        "email": email,
        "password": password,
        "role": "guest",
    },
)

print("Status:", duplicate_response.status_code)
assert duplicate_response.status_code == 409

print("Duplicate registration protection: PASSED")


print("\nTEST 3: User Login")

login_response = client.post(
    "/api/auth/login",
    data={
        "username": email,
        "password": password,
    },
)

print("Status:", login_response.status_code)
assert login_response.status_code == 200

login_data = login_response.json()
assert "access_token" in login_data

print("Login: PASSED")


print("\nTEST 4: Invalid Password")

invalid_login = client.post(
    "/api/auth/login",
    data={
        "username": email,
        "password": "WrongPassword123",
    },
)

print("Status:", invalid_login.status_code)
assert invalid_login.status_code == 401

print("Invalid password rejection: PASSED")


print("\nTEST 5: Authenticated Profile")

profile_response = client.get(
    "/api/auth/me",
    headers={
        "Authorization": f"Bearer {login_data['access_token']}"
    },
)

print("Status:", profile_response.status_code)
assert profile_response.status_code == 200
assert profile_response.json()["email"] == email

print("Authenticated profile: PASSED")


print("\nTEST 6: Unauthenticated Profile")

unauthorized_response = client.get("/api/auth/me")

print("Status:", unauthorized_response.status_code)
assert unauthorized_response.status_code == 401

print("Unauthorized access rejection: PASSED")


print("\nALL AUTHENTICATION TESTS PASSED")
