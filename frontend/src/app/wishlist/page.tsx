"use client";

import Link from "next/link";
import { Heart, Search } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ListingCard from "@/components/ListingCard";
import { useFavorites } from "@/context/FavoritesProvider";
import { listings } from "@/data/listings";

export default function WishlistPage() {
  const { favoriteIds } = useFavorites();

  const favoriteListings = listings.filter((listing) =>
    favoriteIds.includes(listing.id)
  );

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

          {favoriteListings.length > 0 ? (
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
