"use client";

import { Heart } from "lucide-react";
import { useFavorites } from "@/context/FavoritesProvider";

interface FavoriteButtonProps {
  listingId: number;
  className?: string;
}

export default function FavoriteButton({
  listingId,
  className = "",
}: FavoriteButtonProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorite = isFavorite(listingId);

  return (
    <button
      type="button"
      onClick={() => toggleFavorite(listingId)}
      aria-label={favorite ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={favorite}
      className={`grid size-11 place-items-center rounded-full bg-white shadow-md transition hover:scale-105 ${className}`}
    >
      <Heart
        size={22}
        fill={favorite ? "#FF385C" : "none"}
        stroke={favorite ? "#FF385C" : "#374151"}
        strokeWidth={2}
      />
    </button>
  );
}
