import ast
import re
from decimal import Decimal
from pathlib import Path

from sqlalchemy import select

from app.database import SessionLocal
from app.models.entities import Listing, ListingImage, User

ROOT = Path(__file__).resolve().parent.parent
FRONTEND_DATA = ROOT / "frontend" / "src" / "data" / "listings.ts"

def read_array(source, pattern):
    match = re.search(pattern, source, re.DOTALL)
    if not match:
        raise RuntimeError(f"Could not find frontend data: {pattern}")
    return ast.literal_eval(match.group(1))

def main():
    source = FRONTEND_DATA.read_text(encoding="utf-8")

    destinations = read_array(
        source,
        r"const destinations = (\[.*?\]) as const;"
    )
    images = read_array(
        source,
        r"const propertyImages = (\[.*?\]);"
    )

    if len(destinations) != 50:
        raise RuntimeError(f"Expected 50 properties, found {len(destinations)}")

    if not images:
        raise RuntimeError("No property images found")

    db = SessionLocal()

    try:
        host = db.scalar(
            select(User)
            .where(User.role.in_(["host", "admin"]), User.is_active.is_(True))
            .order_by(User.id)
        )

        if host is None:
            raise RuntimeError("No active host or admin account exists.")

        created = 0
        skipped = 0

        for index, item in enumerate(destinations):
            location, country, category, price, title = item
            marker = f"[staybnb-demo-seed:{index + 1}]"

            listing = db.scalar(
                select(Listing).where(Listing.description.contains(marker))
            )

            image_url = (
                f"https://images.unsplash.com/"
                f"{images[index % len(images)]}"
                "?auto=format&fit=crop&w=1000&q=85"
            )

            if listing is not None:
                if not listing.images:
                    db.add(
                        ListingImage(
                            listing_id=listing.id,
                            image_url=image_url,
                            is_cover=True,
                            display_order=0,
                        )
                    )
                skipped += 1
                continue

            listing = Listing(
                host_id=host.id,
                title=title,
                description=(
                    f"Demo property in {location}, {country}. "
                    f"This sample listing is part of the Staybnb demonstration dataset. "
                    f"{marker}"
                ),
                location=location,
                country=country,
                price_per_night=Decimal(str(price)),
                max_guests=2 + (index % 5),
                bedrooms=1 + (index % 4),
                beds=1 + (index % 5),
                bathrooms=float(1 + (index % 3)),
                property_type=category,
                is_active=True,
            )

            db.add(listing)
            db.flush()

            db.add(
                ListingImage(
                    listing_id=listing.id,
                    image_url=image_url,
                    is_cover=True,
                    display_order=0,
                )
            )

            created += 1
            print(f"Prepared database listing {listing.id}: {title}")

        db.commit()

        print("\n===== SEED SUMMARY =====")
        print(f"Host account: {host.full_name} (ID {host.id})")
        print(f"Properties found in frontend: {len(destinations)}")
        print(f"New properties created: {created}")
        print(f"Existing seeded properties skipped: {skipped}")

        total = db.scalar(
            select(Listing).where(Listing.is_active.is_(True))
        )
        print("Seeding completed successfully.")

    except Exception:
        db.rollback()
        raise
    finally:
        db.close()

if __name__ == "__main__":
    main()
