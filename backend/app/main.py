from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path

from app.routes.auth import router as auth_router
from app.routes.listings import router as listings_router
from app.routes.bookings import router as bookings_router
from app.routes.reviews import router as reviews_router
from app.routes.favorites import router as favorites_router

UPLOAD_DIR = Path(__file__).resolve().parent.parent / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

app = FastAPI(
    title="Staybnb API",
    description="Full-stack vacation rental marketplace API",
    version="1.0.0",
)

app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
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
