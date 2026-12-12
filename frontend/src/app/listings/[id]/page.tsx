export const instant = false;

import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  MapPin,
  Users,
} from "lucide-react";
import { notFound } from "next/navigation";
import FavoriteButton from "@/components/FavoriteButton";
import BookingPanel from "@/components/BookingPanel";
import ListingGallery from "@/components/ListingGallery";
import ListingReviews from "@/components/ListingReviews";
import { getListing } from "@/lib/api";
import { resolveImageUrl } from "@/lib/images";

interface ListingDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ListingDetailPage({
  params,
}: ListingDetailPageProps) {
  const { id } = await params;
  const listingId = Number(id);

  if (!Number.isInteger(listingId) || listingId < 1) {
    notFound();
  }

  let listing;

  try {
    listing = await getListing(listingId);
  } catch (error) {
    console.error("STAYBNB LISTING FETCH ERROR:", error);
    throw error;
  }

  const images = [...listing.images].sort(
    (a, b) => Number(b.is_cover) - Number(a.is_cover) ||
      a.display_order - b.display_order
  );

  const coverImage = images[0]?.image_url;

  const details = [
    { icon: BedDouble, label: `${listing.bedrooms} bedrooms` },
    { icon: BedDouble, label: `${listing.beds} beds` },
    { icon: Bath, label: `${listing.bathrooms} bathrooms` },
    { icon: Users, label: `Up to ${listing.max_guests} guests` },
  ];

  return (
    <main className="min-h-screen bg-white">
      <header className="border-b border-gray-200">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-5">
          <Link
            href="/"
            className="text-2xl font-bold tracking-tight text-[#FF385C]"
          >
            staybnb
          </Link>

          <Link
            href="/"
            className="flex items-center gap-2 rounded-full border border-gray-300 px-4 py-2 text-sm font-semibold transition hover:bg-gray-50"
          >
            <ArrowLeft size={17} />
            Back to stays
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-8">
        <div className="mb-5">
          <p className="mb-2 text-sm font-medium text-[#FF385C]">
            {listing.property_type}
          </p>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {listing.title}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-600">
            <span className="flex items-center gap-1">
              <MapPin size={15} />
              {listing.location}, {listing.country}
            </span>
          </div>
        </div>

        <ListingGallery images={images} title={listing.title} />

        <div className="grid gap-10 py-8 lg:grid-cols-[1fr_360px]">
          <section>
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 pb-6">
              <div>
                <h2 className="text-xl font-semibold">
                  Hosted by {listing.host?.full_name ?? "Staybnb host"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Property in {listing.location}, {listing.country}
                </p>
              </div>

              <div className="grid size-12 place-items-center overflow-hidden rounded-full bg-gray-100 text-lg font-bold text-gray-600">
                {listing.host?.avatar_url ? (
                  <Image
                    src={resolveImageUrl(listing.host.avatar_url)}
                    alt={listing.host.full_name}
                    width={48}
                    height={48}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  listing.host?.full_name?.charAt(0).toUpperCase() ?? "S"
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-5 border-b border-gray-200 py-6 sm:grid-cols-4">
              {details.map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-2">
                  <Icon size={20} className="shrink-0 text-gray-700" />
                  <span className="text-sm text-gray-700">{label}</span>
                </div>
              ))}
            </div>

            <div className="border-b border-gray-200 py-6">
              <h2 className="text-lg font-semibold">About this stay</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-gray-600">
                {listing.description.replace(/\s*\[staybnb-demo-seed:\d+\]\s*/g, "").trim()}
              </p>
            </div>

            <div className="border-b border-gray-200 py-6">
              <h2 className="text-lg font-semibold">What this place offers</h2>

              {listing.amenities.length > 0 ? (
                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {listing.amenities.map((amenity) => (
                    <div
                      key={amenity.id}
                      className="flex items-center gap-3 text-sm text-gray-700"
                    >
                      {amenity.icon && (
                        <span className="text-lg">{amenity.icon}</span>
                      )}
                      <span>{amenity.name}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-gray-500">
                  No amenities have been added to this property yet.
                </p>
              )}
            </div>

            <ListingReviews listingId={listing.id} />

            <div className="py-6">
              <h2 className="text-lg font-semibold">Property information</h2>
              <div className="mt-4 space-y-3 text-sm text-gray-600">
                <p>Property type: {listing.property_type}</p>
                <p>Destination: {listing.location}, {listing.country}</p>
                <p>Host: {listing.host?.full_name ?? "Staybnb host"}</p>
                <p>Guest capacity: {listing.max_guests} guests</p>
                <p>Bedrooms: {listing.bedrooms}</p>
                <p>Beds: {listing.beds}</p>
                <p>Bathrooms: {listing.bathrooms}</p>
              </div>
            </div>
          </section>

          <aside>
            <BookingPanel listing={listing} />
          </aside>
        </div>
      </div>
    </main>
  );
}

