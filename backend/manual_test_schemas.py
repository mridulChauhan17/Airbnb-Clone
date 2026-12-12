from app.schemas import UserRegister
from pydantic import ValidationError

user = UserRegister(
    full_name="Test User",
    email="test@example.com",
    password="Password123",
    role="guest"
)

print("Guest registration: PASSED")

try:
    UserRegister(
        full_name="Test User",
        email="test@example.com",
        password="Password123",
        role="admin"
    )
    print("Admin protection: FAILED")
except ValidationError:
    print("Admin protection: PASSED")
