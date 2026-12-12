"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, Search } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ListingCard from "@/components/ListingCard";
import { useFavorites } from "@/context/FavoritesProvider";
import { getListing } from "@/lib/api";
import { listings as demoListings } from "@/data/listings";
import type { Listing } from "@/types/listing";
import type { ApiListing } from "@/types/listing-api";

const demoListingsById = new Map(
  demoListings.map((listing) => [listing.id, listing])
);

function mapApiListing(api: ApiListing): Listing {
  const demo = demoListingsById.get(api.id);

  const coverImage =
    api.images?.find((image) => image.is_cover) ??
    api.images?.[0];

  return {
    id: api.id,
    title: api.title,
    location: api.location,
    country: api.country,
    pricePerNight: Number(api.price_per_night),
    rating: demo?.rating ?? null,
    category: api.category ?? demo?.category ?? "All stays",
    imageUrl: coverImage?.image_url ?? demo?.imageUrl ?? "",
    isGuestFavorite: demo?.isGuestFavorite ?? false,
    hostName: api.host?.full_name ?? "Staybnb host",
    bedrooms: api.bedrooms,
    beds: api.beds,
    bathrooms: api.bathrooms,
    maxGuests: api.max_guests,
  };
}

export default function WishlistPage() {
  const {
    favoriteIds,
    loading: favoritesLoading,
    error: favoritesError,
  } = useFavorites();

  const [favoriteListings, setFavoriteListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadFavoriteListings() {
      if (favoritesLoading) return;

      if (favoriteIds.length === 0) {
        setFavoriteListings([]);
        setLoadError("");
        setLoading(false);
        return;
      }

      setLoading(true);
      setLoadError("");

      const results = await Promise.allSettled(
        favoriteIds.map((id) => getListing(id))
      );

      if (!active) return;

      const successfulListings = results
        .filter(
          (result): result is PromiseFulfilledResult<ApiListing> =>
            result.status === "fulfilled"
        )
        .map((result) => mapApiListing(result.value));

      setFavoriteListings(successfulListings);

      if (results.some((result) => result.status === "rejected")) {
        setLoadError(
          "Some saved properties could not be loaded. Please refresh and try again."
        );
      }

      setLoading(false);
    }

    void loadFavoriteListings();

    return () => {
      active = false;
    };
  }, [favoriteIds, favoritesLoading]);

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-white">
        <div className="mx-auto max-w-[1600px] px-6 py-10 lg:px-10">
          <div className="mb-8">
            <p className="text-sm font-semibold text-[#FF385C]">
              YOUR COLLECTION
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#222222]">
              Wishlist
            </h1>

            <p className="mt-2 text-sm text-[#717171]">
              {favoriteListings.length} saved{" "}
              {favoriteListings.length === 1 ? "stay" : "stays"}
            </p>
          </div>

          {(favoritesError || loadError) && (
            <p className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-600">
              {favoritesError || loadError}
            </p>
          )}

          {loading || favoritesLoading ? (
            <div className="py-24 text-center text-sm text-gray-500">
              Loading your saved stays...
            </div>
          ) : favoriteListings.length > 0 ? (
            <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {favoriteListings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          ) : (
            <div className="mx-auto flex max-w-lg flex-col items-center py-20 text-center">
              <div className="grid size-20 place-items-center rounded-full bg-[#fff0f2]">
                <Heart size={36} className="text-[#FF385C]" />
              </div>

              <h2 className="mt-6 text-xl font-semibold text-[#222222]">
                Your wishlist is empty
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#717171]">
                Save the places you love by tapping the heart on any property.
                They will appear here.
              </p>

              <Link
                href="/"
                className="mt-6 flex items-center gap-2 rounded-lg bg-[#FF385C] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#e31c5f]"
              >
                <Search size={17} />
                Explore stays
              </Link>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}