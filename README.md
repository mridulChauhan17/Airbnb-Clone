<<<<<<< HEAD
# Airbnb-Clone
=======
# Staybnb — Full-stack vacation rental marketplace

Staybnb is a Next.js + React frontend backed by a FastAPI + SQLAlchemy API and SQLite database.

## Project structure

- `frontend/` — Next.js 16, React 19, TypeScript and Tailwind CSS.
- `backend/` — FastAPI, SQLAlchemy, Pydantic, JWT authentication and image uploads.
- `backend/staybnb.db` — included SQLite development database with demo listings and data.
- `backend/uploads/listings/` — local listing image uploads.

## Requirements

- Python 3.11 or newer
- Node.js 20.9 or newer (Node 22 LTS recommended)
- npm

## 1. Backend setup (Windows PowerShell)

```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
```

Generate a private JWT secret and replace `SECRET_KEY` in `backend/.env`:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Start the API from the `backend` directory:

```powershell
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

API health: http://127.0.0.1:8000/api/health  
Interactive API docs: http://127.0.0.1:8000/docs

The database file is `backend/staybnb.db`. Back it up before running migrations or changing data.

## 2. Frontend setup (new terminal)

```powershell
cd frontend
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Open http://localhost:3000.

The frontend environment variable `NEXT_PUBLIC_API_URL` must point to the FastAPI server. The included example uses `http://localhost:8000`.

## Demo data and accounts

The included database is a development snapshot. Existing demo users and records are preserved. For security, no `.env` files or JWT secrets are included in this archive. If you do not know a demo user's password, register a new account through the UI. Choose the guest or host role as appropriate.

## Included functionality

- Airbnb-inspired explore header with All, Homes, Experiences and Services navigation, a pill-shaped destination/date/guest search bar, listing cards, category selection, price/property-type/amenity filters, and pagination.
- Experiences and Services navigation routes with clear Coming Soon placeholder pages (per assignment allowance).
- Listing details with host information, amenities, availability-aware booking panel, photo gallery/lightbox, and reviews.
- Guest registration/login, wishlist/favorites, booking requests, cancellation and My Trips.
- Host listing creation, photo URL/local image upload, edit/deactivate/reactivate, dashboard and reservation management.
- FastAPI endpoints for authentication, listings, bookings, reviews and favorites.
- SQLite persistence for listings, images, users, bookings, reviews and favorites.

## Notes and limitations

- Payments are simulated; no payment processor is connected.
- Booking creation creates a pending booking request. Hosts can confirm or reject it.
- The explore search now sends check-in/check-out to the API so listings with overlapping pending or confirmed reservations are excluded.
- Reviews can be created only for completed bookings.
- Experiences and Services are placeholder sections; their booking/catalog workflows are not implemented.
- Email, SMS, maps/geocoding and production hosting are not configured.
- Run the backend test suite and frontend lint/build in your own environment before deployment.

## Run tests

Backend (from `backend/`):

```powershell
pytest
```

Frontend (from `frontend/`):

```powershell
npm run lint
npm run build
```

## Security

- Never commit `.env`, `.env.local`, database credentials, API keys or production secrets.
- Replace the development JWT secret before sharing or deploying.
- Use HTTPS, a production database, rate limiting, backups and proper migrations before public deployment.
>>>>>>> ff404f5 (Complete Staybnb Airbnb Clone project)
