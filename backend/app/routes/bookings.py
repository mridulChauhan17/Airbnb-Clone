from datetime import date
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.database import get_db
from app.dependencies.auth import get_current_user, require_role
from app.models import Booking, Listing, User
from app.schemas.booking import BookingCreate, BookingResponse

router = APIRouter(prefix="/api/bookings", tags=["Bookings"])

BLOCKING_STATUSES = ("pending", "confirmed")


def get_booking_or_404(db: Session, booking_id: int) -> Booking:
    booking = db.scalar(
        select(Booking)
        .options(selectinload(Booking.listing))
        .where(Booking.id == booking_id)
    )

    if booking is None:
        raise HTTPException(
            status_code=404,
            detail="Booking not found.",
        )

    return booking


def verify_booking_manager(booking: Booking, user: User):
    if user.role == "admin":
        return

    if booking.listing.host_id != user.id:
        raise HTTPException(
            status_code=403,
            detail="You cannot manage this reservation.",
        )


@router.post(
    "",
    response_model=BookingResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_booking(
    booking_data: BookingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "guest":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only guest accounts can create bookings.",
        )

    if booking_data.check_in < date.today():
        raise HTTPException(
            status_code=400,
            detail="Check-in date cannot be in the past.",
        )

    listing = db.scalar(
        select(Listing).where(
            Listing.id == booking_data.listing_id,
            Listing.is_active.is_(True),
        )
    )

    if listing is None:
        raise HTTPException(
            status_code=404,
            detail="Active listing not found.",
        )

    if listing.host_id == current_user.id:
        raise HTTPException(
            status_code=400,
            detail="You cannot book your own property.",
        )

    if booking_data.guests > listing.max_guests:
        raise HTTPException(
            status_code=400,
            detail="Guest count exceeds this property's capacity.",
        )

    overlapping_booking = db.scalar(
        select(Booking.id).where(
            Booking.listing_id == listing.id,
            Booking.status.in_(BLOCKING_STATUSES),
            Booking.check_in < booking_data.check_out,
            Booking.check_out > booking_data.check_in,
        ).limit(1)
    )

    if overlapping_booking is not None:
        raise HTTPException(
            status_code=409,
            detail="This property is already booked for the selected dates.",
        )

    total_nights = (booking_data.check_out - booking_data.check_in).days

    subtotal = (
        listing.price_per_night * total_nights
    ).quantize(Decimal("0.01"))

    cleaning_fee = Decimal("0.00")
    service_fee = Decimal("0.00")
    total_price = subtotal + cleaning_fee + service_fee

    booking = Booking(
        guest_id=current_user.id,
        listing_id=listing.id,
        check_in=booking_data.check_in,
        check_out=booking_data.check_out,
        guests=booking_data.guests,
        total_nights=total_nights,
        subtotal=subtotal,
        cleaning_fee=cleaning_fee,
        service_fee=service_fee,
        total_price=total_price,
        status="pending",
    )

    try:
        db.add(booking)
        db.commit()
        db.refresh(booking)
    except Exception:
        db.rollback()
        raise

    return booking


@router.get("/mine", response_model=list[BookingResponse])
def get_my_bookings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    statement = (
        select(Booking)
        .where(Booking.guest_id == current_user.id)
        .order_by(Booking.created_at.desc())
    )

    return list(db.scalars(statement).all())


@router.get("/host/reservations", response_model=list[BookingResponse])
def get_host_reservations(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("host", "admin")),
):
    statement = (
        select(Booking)
        .options(selectinload(Booking.guest), selectinload(Booking.listing))
        .join(Listing, Booking.listing_id == Listing.id)
    )

    if current_user.role != "admin":
        statement = statement.where(Listing.host_id == current_user.id)

    statement = statement.order_by(Booking.created_at.desc())

    return list(db.scalars(statement).all())


@router.get("/{booking_id}", response_model=BookingResponse)
def get_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    booking = get_booking_or_404(db, booking_id)

    is_guest = booking.guest_id == current_user.id
    is_host = booking.listing.host_id == current_user.id
    is_admin = current_user.role == "admin"

    if not (is_guest or is_host or is_admin):
        raise HTTPException(
            status_code=403,
            detail="You cannot view this booking.",
        )

    return booking


@router.post("/{booking_id}/confirm", response_model=BookingResponse)
def confirm_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("host", "admin")),
):
    booking = get_booking_or_404(db, booking_id)
    verify_booking_manager(booking, current_user)

    if booking.status != "pending":
        raise HTTPException(
            status_code=400,
            detail="Only pending bookings can be confirmed.",
        )

    booking.status = "confirmed"
    db.commit()
    db.refresh(booking)

    return booking


@router.post("/{booking_id}/reject", response_model=BookingResponse)
def reject_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("host", "admin")),
):
    booking = get_booking_or_404(db, booking_id)
    verify_booking_manager(booking, current_user)

    if booking.status != "pending":
        raise HTTPException(
            status_code=400,
            detail="Only pending bookings can be rejected.",
        )

    booking.status = "cancelled"
    db.commit()
    db.refresh(booking)

    return booking


@router.post("/{booking_id}/complete", response_model=BookingResponse)
def complete_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("host", "admin")),
):
    booking = get_booking_or_404(db, booking_id)
    verify_booking_manager(booking, current_user)

    if booking.status != "confirmed":
        raise HTTPException(
            status_code=400,
            detail="Only confirmed bookings can be completed.",
        )

    if date.today() < booking.check_out:
        raise HTTPException(
            status_code=400,
            detail="A booking cannot be completed before its check-out date.",
        )

    booking.status = "completed"
    db.commit()
    db.refresh(booking)

    return booking


@router.post("/{booking_id}/cancel", response_model=BookingResponse)
def cancel_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    booking = get_booking_or_404(db, booking_id)

    if booking.guest_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="You cannot cancel this booking.",
        )

    if booking.status not in BLOCKING_STATUSES:
        raise HTTPException(
            status_code=400,
            detail="This booking cannot be cancelled.",
        )

    booking.status = "cancelled"
    db.commit()
    db.refresh(booking)

    return booking

@router.get("/availability/{listing_id}")
def get_listing_availability(
    listing_id: int,
    db: Session = Depends(get_db),
):
    listing = db.scalar(
        select(Listing.id).where(
            Listing.id == listing_id,
            Listing.is_active.is_(True),
        )
    )

    if listing is None:
        raise HTTPException(
            status_code=404,
            detail="Active listing not found.",
        )

    bookings = db.execute(
        select(Booking.check_in, Booking.check_out)
        .where(
            Booking.listing_id == listing_id,
            Booking.status.in_(BLOCKING_STATUSES),
            Booking.check_out > date.today(),
        )
        .order_by(Booking.check_in.asc())
    ).all()

    return [
        {
            "check_in": check_in.isoformat(),
            "check_out": check_out.isoformat(),
        }
        for check_in, check_out in bookings
    ]
