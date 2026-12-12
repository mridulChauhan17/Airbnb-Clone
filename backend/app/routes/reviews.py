from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies.auth import get_current_user
from app.models import Booking, Review, User
from app.schemas.review import ReviewCreate, ReviewResponse

router = APIRouter(prefix="/api/reviews", tags=["Reviews"])


@router.post(
    "",
    response_model=ReviewResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_review(
    review_data: ReviewCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    booking = db.scalar(
        select(Booking).where(Booking.id == review_data.booking_id)
    )

    if booking is None:
        raise HTTPException(status_code=404, detail="Booking not found.")

    if booking.guest_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You can only review your own bookings.",
        )

    if booking.status != "completed":
        raise HTTPException(
            status_code=400,
            detail="Only completed bookings can be reviewed.",
        )

    if booking.listing.host_id == current_user.id:
        raise HTTPException(
            status_code=400,
            detail="You cannot review your own property.",
        )

    existing_review = db.scalar(
        select(Review).where(Review.booking_id == booking.id)
    )

    if existing_review:
        raise HTTPException(
            status_code=409,
            detail="This booking has already been reviewed.",
        )

    review = Review(
        guest_id=current_user.id,
        listing_id=booking.listing_id,
        booking_id=booking.id,
        rating=review_data.rating,
        comment=review_data.comment,
    )

    db.add(review)

    try:
        db.commit()
        db.refresh(review)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Unable to create review. It may already exist.",
        )

    return review


@router.get("/listing/{listing_id}", response_model=list[ReviewResponse])
def get_listing_reviews(
    listing_id: int,
    db: Session = Depends(get_db),
):
    statement = (
        select(Review)
        .where(Review.listing_id == listing_id)
        .order_by(Review.created_at.desc())
    )

    return list(db.scalars(statement).all())


@router.get("/mine", response_model=list[ReviewResponse])
def get_my_reviews(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    statement = (
        select(Review)
        .where(Review.guest_id == current_user.id)
        .order_by(Review.created_at.desc())
    )

    return list(db.scalars(statement).all())
