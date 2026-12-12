"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Heart, Star } from "lucide-react";
import { useFavorites } from "@/context/FavoritesProvider";
import type { Listing } from "@/types/listing";
import { resolveImageUrl } from "@/lib/images";

interface ListingCardProps {
  listing: Listing;
}

export default function ListingCard({ listing }: ListingCardProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const [imageError, setImageError] = useState(false);
  const favorite = isFavorite(listing.id);

  return (
    <article className="group min-w-0">
      <div className="relative aspect-[1/0.95] overflow-hidden rounded-xl bg-gray-100">
        <Link
          href={`/listings/${listing.id}`}
          aria-label={`View ${listing.title} in ${listing.location}`}
          className="absolute inset-0"
        >
          {!imageError && listing.imageUrl.trim() !== "" ? (
            <Image
              src={resolveImageUrl(listing.imageUrl)}
              alt={listing.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gray-200 text-sm text-gray-500">
              Image unavailable
            </div>
          )}

          {listing.isGuestFavorite && (
            <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1.5 text-xs font-semibold shadow-sm">
              Guest favorite
            </span>
          )}
        </Link>

        <button
          type="button"
          aria-label={favorite ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={favorite}
          onClick={() => toggleFavorite(listing.id)}
          className="absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-full bg-black/20 text-white transition hover:scale-110 hover:bg-black/35"
        >
          <Heart
            size={21}
            fill={favorite ? "#FF385C" : "rgba(0,0,0,0.35)"}
            strokeWidth={2}
            className={favorite ? "text-[#FF385C]" : "text-white"}
          />
        </button>
      </div>

      <Link
        href={`/listings/${listing.id}`}
        className="mt-3 block space-y-1 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF385C]"
      >
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 text-[15px] font-semibold text-[#222222]">
            {listing.location}, {listing.country}
          </h3>

          {listing.rating !== null && (
            <span className="flex shrink-0 items-center gap-1 text-sm">
              <Star size={13} fill="currentColor" />
              {listing.rating.toFixed(2)}
            </span>
          )}
        </div>

        <p className="line-clamp-1 text-sm text-[#717171]">
          {listing.title}
        </p>

        <p className="text-sm text-[#717171]">
          Hosted by {listing.hostName}
        </p>

        <p className="pt-2 text-[15px] text-[#222222]">
          <span className="font-semibold">
            ₹{listing.pricePerNight.toLocaleString("en-IN")}
          </span>{" "}
          <span className="text-[#717171]">night</span>
        </p>
      </Link>
    </article>
  );
}

