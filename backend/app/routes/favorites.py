from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies.auth import get_current_user
from app.models import Favorite, Listing, User
from app.schemas.favorite import FavoriteResponse

router = APIRouter(prefix="/api/favorites", tags=["Favorites"])


@router.post(
    "/{listing_id}",
    response_model=FavoriteResponse,
    status_code=status.HTTP_201_CREATED,
)
def add_favorite(
    listing_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    listing = db.scalar(
        select(Listing).where(
            Listing.id == listing_id,
            Listing.is_active.is_(True),
        )
    )

    if listing is None:
        raise HTTPException(status_code=404, detail="Active listing not found.")

    existing = db.scalar(
        select(Favorite).where(
            Favorite.user_id == current_user.id,
            Favorite.listing_id == listing_id,
        )
    )

    if existing:
        raise HTTPException(
            status_code=409,
            detail="Listing is already in your favorites.",
        )

    favorite = Favorite(
        user_id=current_user.id,
        listing_id=listing_id,
    )

    db.add(favorite)

    try:
        db.commit()
        db.refresh(favorite)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Unable to add favorite. It may already exist.",
        )

    return favorite


@router.get("", response_model=list[FavoriteResponse])
def get_my_favorites(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    statement = (
        select(Favorite)
        .where(Favorite.user_id == current_user.id)
        .order_by(Favorite.created_at.desc())
    )

    return list(db.scalars(statement).all())


@router.delete("/{listing_id}")
def remove_favorite(
    listing_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    favorite = db.scalar(
        select(Favorite).where(
            Favorite.user_id == current_user.id,
            Favorite.listing_id == listing_id,
        )
    )

    if favorite is None:
        raise HTTPException(status_code=404, detail="Favorite not found.")

    db.delete(favorite)
    db.commit()

    return {"message": "Favorite removed successfully."}
