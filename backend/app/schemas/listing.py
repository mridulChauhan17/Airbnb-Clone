from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class ListingCreate(BaseModel):
    title: str = Field(min_length=5, max_length=200)
    description: str = Field(min_length=20)
    location: str = Field(min_length=2, max_length=255)
    country: str = Field(min_length=2, max_length=100)
    price_per_night: Decimal = Field(gt=0, max_digits=10, decimal_places=2)
    max_guests: int = Field(default=2, ge=1)
    bedrooms: int = Field(default=1, ge=0)
    beds: int = Field(default=1, ge=0)
    bathrooms: float = Field(default=1.0, gt=0)
    property_type: str = Field(min_length=2, max_length=50)
    category: Literal["Amazing pools", "Beachfront", "Cabins", "Camping", "Countryside", "Design", "Historical homes", "Mountains"]
    latitude: float | None = None
    longitude: float | None = None
    is_active: bool = None
    amenities: list[int] = Field(default_factory=list)
    image_urls: list[str] = Field(default_factory=list)


class ListingUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=5, max_length=200)
    description: str | None = Field(default=None, min_length=20)
    location: str | None = None
    country: str | None = None
    price_per_night: Decimal | None = Field(default=None, gt=0)
    max_guests: int | None = Field(default=None, ge=1)
    bedrooms: int | None = Field(default=None, ge=0)
    beds: int | None = Field(default=None, ge=0)
    bathrooms: float | None = Field(default=None, gt=0)
    property_type: str | None = None
    category: Literal["Amazing pools", "Beachfront", "Cabins", "Camping", "Countryside", "Design", "Historical homes", "Mountains"] | None = None
    latitude: float | None = None
    longitude: float | None = None
    is_active: bool = None
    amenities: list[int] | None = None
    image_urls: list[str] | None = None


class ListingImageResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    image_url: str
    is_cover: bool
    display_order: int


class HostSummaryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    avatar_url: str | None = None


class AmenityResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    icon: str | None = None


class ListingResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    host_id: int
    title: str
    description: str
    location: str
    country: str
    price_per_night: Decimal
    max_guests: int
    bedrooms: int
    beds: int
    bathrooms: float
    property_type: str
    category: str | None = None
    latitude: float | None
    longitude: float | None
    is_active: bool
    images: list[ListingImageResponse] = Field(default_factory=list)
    host: HostSummaryResponse | None = None
    amenities: list[AmenityResponse] = Field(default_factory=list)
