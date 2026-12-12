"use client";

import Image from "next/image";
import { useState } from "react";
import { X, ChevronLeft, ChevronRight, Images } from "lucide-react";
import { resolveImageUrl } from "@/lib/images";
import type { ApiListingImage } from "@/types/listing-api";

interface ListingGalleryProps {
  images: ApiListingImage[];
  title: string;
}

export default function ListingGallery({
  images,
  title,
}: ListingGalleryProps) {
  const [active, setActive] = useState<number | null>(null);

  const ordered = [...images].sort(
    (a, b) =>
      Number(b.is_cover) - Number(a.is_cover) ||
      a.display_order - b.display_order
  );

  if (!ordered.length) {
    return (
      <div className="grid h-[280px] w-full place-items-center rounded-2xl bg-gray-100 text-gray-500 sm:h-[400px]">
        No property image available
      </div>
    );
  }

  const move = (delta: number) => {
    setActive((current) =>
      current === null
        ? 0
        : (current + delta + ordered.length) % ordered.length
    );
  };

  const mainImageClass =
    ordered.length === 1
      ? "col-span-4 row-span-2"
      : "col-span-4 row-span-2 sm:col-span-2";

  return (
    <>
      <div
        className="relative grid h-[280px] w-full grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-2xl bg-gray-100 sm:h-[400px] lg:h-[440px]"
        aria-label={`${title} photo gallery`}
      >
        <button
          type="button"
          onClick={() => setActive(0)}
          className={`group relative min-h-0 min-w-0 overflow-hidden bg-gray-100 ${mainImageClass}`}
          aria-label="Open main property photo"
        >
          <Image
            src={resolveImageUrl(ordered[0].image_url)}
            alt={title}
            fill
            priority
            sizes="(max-width: 640px) 100vw, 50vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        </button>

        {ordered.slice(1, 5).map((image, index) => (
          <button
            type="button"
            key={image.id}
            onClick={() => setActive(index + 1)}
            className={`group relative hidden min-h-0 min-w-0 overflow-hidden bg-gray-100 sm:block ${
              ordered.length === 2 ? "row-span-2" : ""
            }`}
            aria-label={`Open property photo ${index + 2}`}
          >
            <Image
              src={resolveImageUrl(image.image_url)}
              alt={`${title} photo ${index + 2}`}
              fill
              sizes="25vw"
              className="object-cover transition duration-500 group-hover:scale-105"
            />
          </button>
        ))}

        {ordered.length > 1 && (
          <button
            type="button"
            onClick={() => setActive(0)}
            className="absolute bottom-4 right-4 z-10 flex items-center gap-2 rounded-lg border border-gray-800 bg-white px-4 py-2 text-sm font-semibold text-gray-900 shadow-md transition hover:bg-gray-100"
          >
            <Images size={17} />
            Show all {ordered.length} photos
          </button>
        )}
      </div>

      {active !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Property photo gallery"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4"
        >
          <button
            type="button"
            onClick={() => setActive(null)}
            aria-label="Close gallery"
            className="absolute right-5 top-5 z-10 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
          >
            <X />
          </button>

          <button
            type="button"
            onClick={() => move(-1)}
            aria-label="Previous photo"
            className="absolute left-3 z-10 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
          >
            <ChevronLeft />
          </button>

          <div className="relative h-[80vh] w-full max-w-5xl">
            <Image
              src={resolveImageUrl(ordered[active].image_url)}
              alt={`${title} photo ${active + 1}`}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>

          <button
            type="button"
            onClick={() => move(1)}
            aria-label="Next photo"
            className="absolute right-3 z-10 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
          >
            <ChevronRight />
          </button>

          <p className="absolute bottom-5 text-sm text-white">
            {active + 1} / {ordered.length}
          </p>
        </div>
      )}
    </>
  );
}
