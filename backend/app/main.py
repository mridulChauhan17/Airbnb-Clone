
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.storage import UPLOAD_DIR

from app.routes.auth import router as auth_router
from app.routes.listings import router as listings_router
from app.routes.bookings import router as bookings_router
from app.routes.reviews import router as reviews_router
from app.routes.favorites import router as favorites_router


app = FastAPI(
    title="Staybnb API",
    description="Full-stack vacation rental marketplace API",
    version="1.0.0",
)

app.mount(
    "/uploads",
    StaticFiles(directory=str(UPLOAD_DIR)),
    name="uploads",
)

# Local development origins
allowed_origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

# Production frontend origin(s), configured through Railway
frontend_urls = os.getenv("FRONTEND_URL", "")

allowed_origins.extend(
    url.strip().rstrip("/")
    for url in frontend_urls.split(",")
    if url.strip()
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(listings_router)
app.include_router(bookings_router)
app.include_router(reviews_router)
app.include_router(favorites_router)


@app.get("/")
async def root():
    return {
        "message": "Welcome to Staybnb API",
        "status": "running",
        "version": "1.0.0",
    }


@app.get("/api/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "Staybnb Backend",
    }
