"use client";

import { useEffect, useMemo, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { listings as demoListings } from "@/data/listings";
import { getAmenities, getListings } from "@/lib/api";
import type { ApiAmenity, ApiListing } from "@/types/listing-api";
import type { Listing } from "@/types/listing";
import Navbar from "@/components/Navbar";
import SearchBar from "@/components/SearchBar";
import CategoryBar from "@/components/CategoryBar";
import ListingCard from "@/components/ListingCard";
import Footer from "@/components/Footer";
import { resolveImageUrl } from "@/lib/images";

const demoListingsById = new Map(
  demoListings.map((listing) => [listing.id, listing])
);

function mapApiListing(apiListing: ApiListing): Listing {
  const demoListing = demoListingsById.get(apiListing.id);

  const coverImage =
    apiListing.images.find((image) => image.is_cover) ??
    apiListing.images[0];

  return {
    id: apiListing.id,
    title: apiListing.title,
    location: apiListing.location,
    country: apiListing.country,
    pricePerNight: Number(apiListing.price_per_night),
    rating: demoListing?.rating ?? null,
    category: apiListing.category ?? demoListing?.category ?? "All stays",
    imageUrl: coverImage?.image_url ? resolveImageUrl(coverImage.image_url) : demoListing?.imageUrl ?? "",
    isGuestFavorite: demoListing?.isGuestFavorite ?? false,
    hostName: apiListing.host?.full_name ?? "Staybnb host",
    bedrooms: apiListing.bedrooms,
    beds: apiListing.beds,
    bathrooms: apiListing.bathrooms,
    maxGuests: apiListing.max_guests,
  };
}

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState("All stays");
  const [searchLocation, setSearchLocation] = useState("");
  const [guestCount, setGuestCount] = useState(1);
  const [searchCheckIn, setSearchCheckIn] = useState("");
  const [searchCheckOut, setSearchCheckOut] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [amenities, setAmenities] = useState<ApiAmenity[]>([]);
  const [selectedAmenityIds, setSelectedAmenityIds] = useState<number[]>([]);

  const [minPriceInput, setMinPriceInput] = useState("");
  const [maxPriceInput, setMaxPriceInput] = useState("");
  const [minPrice, setMinPrice] = useState<number | null>(null);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [priceError, setPriceError] = useState("");

  const [apiListings, setApiListings] = useState<Listing[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const listingsPerPage = 12;
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadListings() {
      try {
        const response = await getListings({
          location: searchLocation || undefined,
          guests: guestCount,
          checkIn: searchCheckIn || undefined,
          checkOut: searchCheckOut || undefined,
          propertyType: propertyType || undefined,
          amenityIds: selectedAmenityIds,
        });

        if (active) {
          setApiListings(response.map(mapApiListing));
        }
      } catch (error) {
        if (active) {
          setApiError(
            error instanceof Error
              ? error.message
              : "Unable to load stays. Please try again."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadListings();

    return () => {
      active = false;
    };
  }, [searchLocation, guestCount, searchCheckIn, searchCheckOut, propertyType, selectedAmenityIds]);

  useEffect(() => {
    let active = true;
    getAmenities()
      .then((items) => { if (active) setAmenities(items); })
      .catch(() => { if (active) setAmenities([]); });
    return () => { active = false; };
  }, []);

  const filteredListings = useMemo(() => {
    return apiListings.filter((listing) => {
      const matchesCategory =
        selectedCategory === "All stays" ||
        listing.category === selectedCategory;

      const matchesLocation =
        !searchLocation ||
        listing.location.toLowerCase().includes(searchLocation.toLowerCase()) ||
        listing.country.toLowerCase().includes(searchLocation.toLowerCase());

      const matchesGuests = guestCount <= (listing.maxGuests ?? 0);

      const matchesMinPrice =
        minPrice === null || listing.pricePerNight >= minPrice;

      const matchesMaxPrice =
        maxPrice === null || listing.pricePerNight <= maxPrice;

      return (
        matchesCategory &&
        matchesLocation &&
        matchesGuests &&
        matchesMinPrice &&
        matchesMaxPrice
      );
    });
  }, [
    apiListings,
    selectedCategory,
    searchLocation,
    guestCount,
    minPrice,
    maxPrice,
    propertyType,
    selectedAmenityIds,
  ]);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, searchLocation, guestCount, minPrice, maxPrice, propertyType, searchCheckIn, searchCheckOut, selectedAmenityIds]);

  const totalPages = Math.ceil(filteredListings.length / listingsPerPage);
  const paginatedListings = filteredListings.slice(
    (currentPage - 1) * listingsPerPage,
    currentPage * listingsPerPage
  );

  function handleSearch(filters: {
    location: string;
    checkIn: string;
    checkOut: string;
    guests: number;
  }) {
    setLoading(true);
    setApiError("");
    setSearchLocation(filters.location.trim());
    setGuestCount(filters.guests);
    setSearchCheckIn(filters.checkIn);
    setSearchCheckOut(filters.checkOut);
  }

  function applyPriceFilters() {
    const minimum =
      minPriceInput.trim() === "" ? null : Number(minPriceInput);

    const maximum =
      maxPriceInput.trim() === "" ? null : Number(maxPriceInput);

    if (
      (minimum !== null && (!Number.isFinite(minimum) || minimum < 0)) ||
      (maximum !== null && (!Number.isFinite(maximum) || maximum < 0))
    ) {
      setPriceError("Enter valid non-negative prices.");
      return;
    }

    if (minimum !== null && maximum !== null && minimum > maximum) {
      setPriceError("Minimum price cannot exceed maximum price.");
      return;
    }

    setPriceError("");
    setMinPrice(minimum);
    setMaxPrice(maximum);
  }

  function clearPriceFilters() {
    setMinPriceInput("");
    setMaxPriceInput("");
    setMinPrice(null);
    setMaxPrice(null);
    setPriceError("");
  }

  function clearSearchFilters() {
    setSearchLocation("");
    setGuestCount(1);
    setSearchCheckIn("");
    setSearchCheckOut("");
    setPropertyType("");
    setSelectedAmenityIds([]);
    setSelectedCategory("All stays");
    clearPriceFilters();
  }

  return (
    <main className="min-h-screen bg-white">
      <Navbar />

      <SearchBar onSearch={handleSearch} destinations={apiListings} />

      <CategoryBar onSelect={setSelectedCategory} />

      <section className="mx-auto max-w-[1600px] px-6 py-8 lg:px-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-1 text-sm font-medium text-[#FF385C]">
              FIND YOUR NEXT GETAWAY
            </p>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Explore stays
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Discover beautiful places for your next adventure.
            </p>
          </div>

          <p className="text-sm text-gray-500">
            {loading ? "Loading stays..." : `${filteredListings.length} stays found`}
          </p>
        </div>

        <div className="mb-8 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <SlidersHorizontal size={19} />
            <h2 className="font-semibold">Filter by nightly price</h2>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label
                htmlFor="min-price"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Minimum price ({"\u20B9"})
              </label>
              <input
                id="min-price"
                type="number"
                min="0"
                step="100"
                value={minPriceInput}
                onChange={(event) => setMinPriceInput(event.target.value)}
                placeholder="No minimum"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-[#FF385C] focus:ring-2 focus:ring-[#FF385C]/10"
              />
            </div>

            <div className="flex-1">
              <label
                htmlFor="max-price"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Maximum price ({"\u20B9"})
              </label>
              <input
                id="max-price"
                type="number"
                min="0"
                step="100"
                value={maxPriceInput}
                onChange={(event) => setMaxPriceInput(event.target.value)}
                placeholder="No maximum"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-[#FF385C] focus:ring-2 focus:ring-[#FF385C]/10"
              />
            </div>

            <div className="flex-1">
              <label htmlFor="property-type-filter" className="mb-2 block text-sm font-medium text-gray-700">
                Property type
              </label>
              <select
                id="property-type-filter"
                value={propertyType}
                onChange={(event) => { setLoading(true); setPropertyType(event.target.value); }}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm"
              >
                <option value="">Any property type</option>
                {["Apartment", "House", "Villa", "Cabin", "Cottage", "Guesthouse"].map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            <div className="flex-1">
              <label htmlFor="amenity-filter" className="mb-2 block text-sm font-medium text-gray-700">
                Amenities
              </label>
              <select
                id="amenity-filter"
                value={selectedAmenityIds[0]?.toString() ?? ""}
                onChange={(event) => {
                  setLoading(true);
                  setSelectedAmenityIds(
                    event.target.value ? [Number(event.target.value)] : []
                  );
                }}
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm"
              >
                <option value="">Any amenities</option>
                {amenities.map((amenity) => (
                  <option key={amenity.id} value={amenity.id}>
                    {amenity.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={applyPriceFilters}
              className="rounded-xl bg-[#FF385C] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#e31c5f]"
            >
              Apply filters
            </button>

            <button
              type="button"
              onClick={clearPriceFilters}
              className="flex items-center justify-center gap-2 rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold transition hover:bg-gray-50"
            >
              <X size={16} />
              Clear price
            </button>
          </div>

          {priceError && (
            <p role="alert" className="mt-3 text-sm text-red-600">
              {priceError}
            </p>
          )}

          {(minPrice !== null || maxPrice !== null) && (
            <p className="mt-3 text-sm text-gray-500">
              Showing stays priced between{" "}
              {minPrice !== null
                ? `â‚¹${minPrice.toLocaleString("en-IN")}`
                : "any price"}{" "}
              and{" "}
              {maxPrice !== null
                ? `â‚¹${maxPrice.toLocaleString("en-IN")}`
                : "any price"}{" "}
              per night.
            </p>
          )}
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <p className="text-sm text-gray-500">Loading available stays...</p>
          </div>
        ) : apiError ? (
          <div className="flex min-h-64 flex-col items-center justify-center text-center">
            <h2 className="text-xl font-semibold">Could not load stays</h2>
            <p role="alert" className="mt-2 text-sm text-red-600">
              {apiError}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-lg bg-[#FF385C] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#e31c5f]"
            >
              Try again
            </button>
          </div>
        ) : filteredListings.length > 0 ? (
          <>
            <div className="grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {paginatedListings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>

            {totalPages > 1 && (
              <nav
                aria-label="Listing pagination"
                className="mt-12 flex flex-wrap items-center justify-center gap-2"
              >
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                  className="rounded-xl border border-gray-300 px-4 py-2 text-sm font-medium transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                  <button
                    key={page}
                    type="button"
                    aria-current={currentPage === page ? "page" : undefined}
                    onClick={() => setCurrentPage(page)}
                    className={`h-10 min-w-10 rounded-xl px-3 text-sm font-semibold transition ${
                      currentPage === page
                        ? "bg-[#FF385C] text-white"
                        : "border border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                  className="rounded-xl border border-gray-300 px-4 py-2 text-sm font-medium transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </nav>
            )}

            <p className="mt-4 text-center text-sm text-gray-500">
              Showing {(currentPage - 1) * listingsPerPage + 1} to {Math.min(currentPage * listingsPerPage, filteredListings.length)} of {filteredListings.length} stays
            </p>
          </>
        ) : (
          <div className="flex min-h-64 flex-col items-center justify-center text-center">
            <h2 className="text-xl font-semibold">No stays found</h2>
            <p className="mt-2 text-sm text-gray-500">
              Try changing your destination, category, guest count or price range.
            </p>
            <button
              type="button"
              onClick={clearSearchFilters}
              className="mt-5 rounded-lg bg-[#FF385C] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#e31c5f]"
            >
              Clear search and price filters
            </button>
          </div>
        )}
      </section>

      <Footer />
    </main>
  );
}




