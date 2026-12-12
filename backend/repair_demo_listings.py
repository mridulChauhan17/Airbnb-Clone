from sqlalchemy import select
from app.database import SessionLocal
from app.models.entities import Listing, Amenity

BASE = ["Wifi", "Kitchen", "Air conditioning", "TV"]

CATEGORY_AMENITIES = {
    "beachfront": BASE + [
        "Beach access", "Balcony", "Free parking",
        "Washing machine", "BBQ grill"
    ],
    "cabins": BASE + [
        "Heating", "Fireplace", "Free parking",
        "Garden", "Balcony"
    ],
    "mountains": BASE + [
        "Heating", "Fireplace", "Free parking",
        "Balcony", "Garden"
    ],
    "countryside": BASE + [
        "Garden", "Free parking", "Heating",
        "Breakfast", "Balcony"
    ],
    "amazing pools": BASE + [
        "Swimming pool", "Balcony", "Gym",
        "Free parking", "Elevator"
    ],
    "historical homes": BASE + [
        "Heating", "Garden", "Balcony",
        "Breakfast", "Free parking"
    ],
    "design": BASE + [
        "Dedicated workspace", "Elevator",
        "Washing machine", "Balcony"
    ],
}

def main():
    db = SessionLocal()

    try:
        amenity_records = db.scalars(select(Amenity)).all()
        amenity_map = {
            item.name.strip().lower(): item
            for item in amenity_records
        }

        required = {
            name.lower()
            for names in CATEGORY_AMENITIES.values()
            for name in names
        }

        missing = required - set(amenity_map)
        if missing:
            raise RuntimeError(
                f"Missing amenity records: {sorted(missing)}"
            )

        listings = db.scalars(
            select(Listing).where(
                Listing.description.contains("[staybnb-demo-seed:")
            ).order_by(Listing.id)
        ).all()

        updated = 0
        preserved = 0
        descriptions_cleaned = 0

        for listing in listings:
            category = (listing.property_type or "").strip().lower()
            names = CATEGORY_AMENITIES.get(category, BASE)

            # Preserve any amenities already assigned.
            if not listing.amenities:
                listing.amenities = [
                    amenity_map[name.lower()] for name in names
                ]
                updated += 1
            else:
                preserved += 1

            # Remove the internal seed marker.
            cleaned = listing.description
            import re
            cleaned = re.sub(
                r"\s*\[staybnb-demo-seed:\d+\]\s*",
                " ",
                cleaned
            ).strip()

            # Replace only the original generic seed description.
            if cleaned.startswith("Demo property in "):
                cleaned = (
                    f"Discover {listing.title} in "
                    f"{listing.location}, {listing.country}. "
                    "This sample Staybnb property showcases the "
                    "listing, photos and booking experience."
                )

            if cleaned != listing.description:
                listing.description = cleaned
                descriptions_cleaned += 1

        db.commit()

        print("\n===== REPAIR COMPLETE =====")
        print("Demo listings found:", len(listings))
        print("Listings given sample amenities:", updated)
        print("Listings with existing amenities preserved:", preserved)
        print("Descriptions cleaned:", descriptions_cleaned)

        print("\n===== VERIFICATION =====")
        for listing in listings:
            print(
                f"{listing.id} | {listing.title} | "
                f"{', '.join(a.name for a in listing.amenities)}"
            )

    except Exception:
        db.rollback()
        raise
    finally:
        db.close()

if __name__ == "__main__":
    main()
