from datetime import date
from decimal import Decimal
from io import BytesIO
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Query, status, File, UploadFile
from PIL import Image
from sqlalchemy import select, exists, or_
from sqlalchemy.orm import Session, selectinload

from app.database import get_db
from app.dependencies.auth import require_role
from app.models import Amenity, Booking, Listing, ListingImage, User
from app.schemas.listing import ListingCreate, ListingUpdate, ListingResponse, AmenityResponse
from app.storage import LISTING_UPLOAD_DIR

router = APIRouter(prefix="/api/listings", tags=["Listings"])


def listing_options():
    return (
        selectinload(Listing.images),
        selectinload(Listing.host),
        selectinload(Listing.amenities),
    )


def get_listing_or_404(db: Session, listing_id: int) -> Listing:
    listing = db.scalar(
        select(Listing)
        .options(*listing_options())
        .where(Listing.id == listing_id)
    )

    if not listing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Listing not found.",
        )

    return listing


@router.post(
    "",
    response_model=ListingResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_listing(
    listing_data: ListingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("host", "admin")),
):
    amenity_ids = set(listing_data.amenities)

    amenities = list(
        db.scalars(
            select(Amenity).where(Amenity.id.in_(amenity_ids))
        ).all()
    ) if amenity_ids else []

    if len(amenities) != len(amenity_ids):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="One or more selected amenities do not exist.",
        )

    image_urls = [
        url.strip()
        for url in listing_data.image_urls
        if url.strip()
    ]

    listing = Listing(
        **listing_data.model_dump(exclude={"amenities", "image_urls"}),
        host_id=current_user.id,
        amenities=amenities,
    )

    db.add(listing)
    db.flush()

    for index, image_url in enumerate(image_urls):
        db.add(
            ListingImage(
                listing_id=listing.id,
                image_url=image_url,
                is_cover=(index == 0),
                display_order=index,
            )
        )

    db.commit()

    return get_listing_or_404(db, listing.id)


UPLOAD_DIR = LISTING_UPLOAD_DIR
MAX_IMAGE_SIZE = 5 * 1024 * 1024
MAX_IMAGES_PER_REQUEST = 10
ALLOWED_IMAGE_FORMATS = {
    "JPEG": ".jpg",
    "PNG": ".png",
    "WEBP": ".webp",
}


@router.post("/{listing_id}/images", response_model=ListingResponse)
async def upload_listing_images(
    listing_id: int,
    files: list[UploadFile] = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("host", "admin")),
):
    listing = get_listing_or_404(db, listing_id)

    if listing.host_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You cannot upload images to another host's listing.",
        )

    if not files or len(files) > MAX_IMAGES_PER_REQUEST:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Upload between 1 and 10 images per request.",
        )

    validated_images = []

    for upload in files:
        image_bytes = await upload.read(MAX_IMAGE_SIZE + 1)

        if not image_bytes:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Empty image files are not allowed.",
            )

        if len(image_bytes) > MAX_IMAGE_SIZE:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail="Each image must be 5 MB or smaller.",
            )

        try:
            image = Image.open(BytesIO(image_bytes))
            image.verify()

            image = Image.open(BytesIO(image_bytes))
            image_format = image.format
            width, height = image.size

            if image_format not in ALLOWED_IMAGE_FORMATS or width < 1 or height < 1:
                raise ValueError("Unsupported image format or dimensions.")

        except Exception:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Only valid JPEG, PNG, and WebP images are accepted.",
            )

        filename = f"{uuid4().hex}{ALLOWED_IMAGE_FORMATS[image_format]}"
        validated_images.append((filename, image_bytes))

    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    saved_paths = []

    try:
        next_order = max(
            (image.display_order for image in listing.images),
            default=-1,
        ) + 1

        has_cover = any(image.is_cover for image in listing.images)

        for index, (filename, image_bytes) in enumerate(validated_images):
            file_path = UPLOAD_DIR / filename
            file_path.write_bytes(image_bytes)
            saved_paths.append(file_path)

            listing.images.append(
                ListingImage(
                    image_url=f"/uploads/listings/{filename}",
                    is_cover=(not has_cover and index == 0),
                    display_order=next_order + index,
                )
            )

        db.commit()

    except Exception:
        db.rollback()

        for file_path in saved_paths:
            file_path.unlink(missing_ok=True)

        raise

    return get_listing_or_404(db, listing_id)


@router.get("", response_model=list[ListingResponse])
def get_listings(
    location: str | None = Query(default=None, min_length=1),
    guests: int | None = Query(default=None, ge=1),
    min_price: Decimal | None = Query(default=None, gt=0),
    max_price: Decimal | None = Query(default=None, gt=0),
    property_type: str | None = None,
    amenity_ids: list[int] = Query(default=[]),
    check_in: date | None = None,
    check_out: date | None = None,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    if min_price is not None and max_price is not None:
        if min_price > max_price:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Minimum price cannot exceed maximum price.",
            )

    statement = (
        select(Listing)
        .options(*listing_options())
        .where(Listing.is_active.is_(True))
    )

    if location:
        search_term = f"%{location.strip()}%"
        statement = statement.where(
            or_(
                Listing.location.ilike(search_term),
                Listing.country.ilike(search_term),
            )
        )

    if guests is not None:
        statement = statement.where(Listing.max_guests >= guests)

    if min_price is not None:
        statement = statement.where(
            Listing.price_per_night >= min_price
        )

    if max_price is not None:
        statement = statement.where(
            Listing.price_per_night <= max_price
        )

    if property_type:
        statement = statement.where(
            Listing.property_type.ilike(property_type.strip())
        )

    for amenity_id in amenity_ids:
        statement = statement.where(
            Listing.amenities.any(Amenity.id == amenity_id)
        )

    if (check_in is None) != (check_out is None):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Both check_in and check_out are required together.",
        )

    if check_in is not None and check_out is not None:
        if check_out <= check_in:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Check-out must be after check-in.",
            )
        if check_in < date.today():
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Check-in cannot be in the past.",
            )
        unavailable = exists(
            select(Booking.id).where(
                Booking.listing_id == Listing.id,
                Booking.status.in_(("pending", "confirmed")),
                Booking.check_in < check_out,
                Booking.check_out > check_in,
            )
        )
        statement = statement.where(~unavailable)

    statement = (
        statement
        .order_by(Listing.created_at.desc())
        .offset(skip)
        .limit(limit)
    )

    return list(db.scalars(statement).all())


@router.get("/mine", response_model=list[ListingResponse])
def get_my_listings(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("host", "admin")),
):
    statement = (
        select(Listing)
        .options(*listing_options())
        .where(Listing.host_id == current_user.id)
        .order_by(Listing.created_at.desc())
    )

    return list(db.scalars(statement).all())


@router.get("/amenities", response_model=list[AmenityResponse])
def get_amenities(db: Session = Depends(get_db)):
    return list(db.scalars(select(Amenity).order_by(Amenity.name)).all())


@router.get("/admin/all", response_model=list[ListingResponse])
def get_all_listings_for_admin(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin")),
):
    statement = (
        select(Listing)
        .options(*listing_options())
        .order_by(Listing.created_at.desc())
    )

    return list(db.scalars(statement).all())

@router.get("/{listing_id}", response_model=ListingResponse)
def get_listing(
    listing_id: int,
    db: Session = Depends(get_db),
):
    listing = get_listing_or_404(db, listing_id)

    if not listing.is_active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Listing not found.",
        )

    return listing


@router.patch("/{listing_id}", response_model=ListingResponse)
def update_listing(
    listing_id: int,
    listing_data: ListingUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("host", "admin")),
):
    listing = get_listing_or_404(db, listing_id)

    if listing.host_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You cannot modify another host's listing.",
        )

    updates = listing_data.model_dump(
        exclude_unset=True,
        exclude={"amenities", "image_urls"},
    )

    for field, value in updates.items():
        setattr(listing, field, value)

    if "amenities" in listing_data.model_fields_set:
        amenity_ids = set(listing_data.amenities or [])

        amenities = list(
            db.scalars(
                select(Amenity).where(Amenity.id.in_(amenity_ids))
            ).all()
        ) if amenity_ids else []

        if len(amenities) != len(amenity_ids):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="One or more selected amenities do not exist.",
            )

        listing.amenities = amenities

    if "image_urls" in listing_data.model_fields_set:
        image_urls = [
            url.strip()
            for url in (listing_data.image_urls or [])
            if url.strip()
        ]

        listing.images.clear()
        db.flush()

        for index, image_url in enumerate(image_urls):
            listing.images.append(
                ListingImage(
                    image_url=image_url,
                    is_cover=(index == 0),
                    display_order=index,
                )
            )

    db.commit()

    return get_listing_or_404(db, listing_id)


@router.delete("/{listing_id}")
def deactivate_listing(
    listing_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("host", "admin")),
):
    listing = get_listing_or_404(db, listing_id)

    if listing.host_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You cannot deactivate another host's listing.",
        )

    listing.is_active = False
    db.commit()

    return {"message": "Listing successfully deactivated."}


@router.patch("/{listing_id}/reactivate", response_model=ListingResponse)
def reactivate_listing(
    listing_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("host", "admin")),
):
    listing = get_listing_or_404(db, listing_id)

    if listing.host_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You cannot reactivate another host's listing.",
        )

    if listing.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This listing is already active.",
        )

    listing.is_active = True
    db.commit()

    return get_listing_or_404(db, listing_id)
