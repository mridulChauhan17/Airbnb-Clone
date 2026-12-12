import os
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parents[1]

STORAGE_DIR = Path(
    os.getenv("STORAGE_DIR", str(BACKEND_DIR))
).expanduser()

STORAGE_DIR.mkdir(parents=True, exist_ok=True)

DATABASE_PATH = STORAGE_DIR / "staybnb.db"

UPLOAD_DIR = STORAGE_DIR / "uploads"
LISTING_UPLOAD_DIR = UPLOAD_DIR / "listings"

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
LISTING_UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
