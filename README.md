# Staybnb — Full-Stack Vacation Rental Marketplace

A full-stack vacation rental marketplace inspired by Airbnb, built with **Next.js, React, FastAPI, and SQLite**. Staybnb allows guests to discover properties, manage wishlists, and request bookings, while hosts can create and manage property listings and reservations.

<p align="center">

  **[🌐 Live Demo](https://airbnb-clone-iota-orpin.vercel.app/)**

</p>

---

## Overview

Staybnb is designed to provide an Airbnb-inspired property discovery and booking experience with separate workflows for guests and hosts.

The application combines a responsive Next.js frontend with a FastAPI backend and persistent SQLite storage.

## Features

### 🏡 Property Discovery
- Browse vacation rental listings.
- Search properties by destination, dates, and guest count.
- Explore property categories.
- Filter by price, property type, and amenities.
- Navigate listings using pagination.
- View detailed property information.

### 📸 Property Details
- Property photo gallery with lightbox.
- Host information and property descriptions.
- Amenities and guest capacity.
- Availability-aware booking interface.
- Property reviews.

### 👤 Guest Features
- User registration and authentication.
- Guest and host account roles.
- Save properties to a wishlist.
- Submit booking requests.
- View booking history through My Trips.
- Cancel existing bookings.

### 🏠 Host Features
- Create and publish property listings.
- Upload property images or provide image URLs.
- Edit existing listings.
- Deactivate and reactivate properties.
- Manage guest reservations.
- Confirm or reject booking requests.

### 🔐 Backend and Data Management
- RESTful API built with FastAPI.
- JWT-based authentication.
- SQLAlchemy ORM.
- Persistent SQLite database.
- Booking conflict validation.
- Separate backend modules for authentication, listings, bookings, reviews, and favorites.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js 16, React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Backend | Python, FastAPI |
| Database | SQLite |
| ORM | SQLAlchemy |
| Validation | Pydantic |
| Authentication | JWT |
| Image Handling | Local uploads and image URLs |
| Deployment | Vercel (frontend), Railway (backend) |

---

## Project Structure

```text
Staybnb/
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   └── lib/
│   ├── public/
│   ├── package.json
│   └── .env.example
│
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   │   ├── auth.py
│   │   │   ├── listings.py
│   │   │   ├── bookings.py
│   │   │   ├── reviews.py
│   │   │   └── favorites.py
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── utils/
│   │   └── main.py
│   ├── uploads/
│   ├── requirements.txt
│   └── .env.example
│
└── README.md
```

---

## Getting Started

### Prerequisites

Make sure you have installed:

- Python 3.11 or newer
- Node.js 20.9 or newer (Node.js 22 LTS recommended)
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/mridulChauhan17/Airbnb-Clone.git
cd Airbnb-Clone
```

### 2. Backend Setup

Open a terminal:

```powershell
cd backend

py -3.12 -m venv .venv

.\.venv\Scripts\Activate.ps1

python -m pip install --upgrade pip

pip install -r requirements.txt

Copy-Item .env.example .env
```

Generate a secure JWT secret:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Add the generated secret to `backend/.env` by updating `SECRET_KEY`.

Start the backend:

```powershell
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Backend API:

- API: http://127.0.0.1:8000
- Health Check: http://127.0.0.1:8000/api/health
- Interactive API Documentation: http://127.0.0.1:8000/docs

### 3. Frontend Setup

Open another terminal:

```powershell
cd frontend

npm ci

Copy-Item .env.example .env.local

npm run dev
```

Configure the frontend environment variable in `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Start the frontend:

```bash
npm run dev
```

Open the application:

**http://localhost:3000**

---

## Booking Workflow

Staybnb implements a request-based booking workflow.

1. A guest selects a property and booking dates.
2. The application validates availability and guest capacity.
3. A booking request is created with a pending status.
4. The host can confirm or reject the request.
5. Guests can view and manage their bookings.

The backend checks for overlapping pending or confirmed bookings to prevent conflicting reservations.

---

## API Overview

The backend exposes REST API endpoints organized into the following modules:

| Module | Responsibility |
|---|---|
| Authentication | Registration, login, user authentication |
| Listings | Property creation, retrieval, updating and management |
| Bookings | Booking requests, cancellation and reservations |
| Reviews | Property reviews |
| Favorites | Wishlist and saved properties |

Interactive endpoint documentation is available at:

`http://127.0.0.1:8000/docs`

---

## Testing

### Backend

Run from the `backend/` directory:

```bash
pytest
```

### Frontend

Run from the `frontend/` directory:

```bash
npm run lint
npm run build
```

---

## Current Limitations

- Payments are simulated; no real payment gateway is integrated.
- Booking requests require host confirmation or rejection.
- Experiences and Services are placeholder sections.
- Email and SMS notifications are not configured.
- Maps and geocoding integrations are not configured.

---

## Security Notes

- Keep `.env` and `.env.local` files private.
- Never commit API keys, JWT secrets, or production credentials.
- Replace development secrets before deployment.
- Use HTTPS and secure production configuration.
- Maintain regular database backups.
- Use appropriate database migrations for production updates.

---

## Author

**Mridul Chauhan**

Full-Stack Developer | Computer Science Engineering

**Project:** Staybnb — Full-Stack Vacation Rental Marketplace

**Live Application:** https://airbnb-clone-iota-orpin.vercel.app/

**GitHub:** https://github.com/mridulChauhan17/Airbnb-Clone

---

<p align="center">

  Built with ❤️ by **Mridul Chauhan**

</p>
