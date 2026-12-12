"use client";

import { resolveImageUrl } from "@/lib/images";
import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  MapPin,
  Users,
  Moon,
  ArrowLeft,
  ArrowRight,
  XCircle,
  LoaderCircle,
  Plane,
} from "lucide-react";
import { useAuth } from "@/context/AuthProvider";
import {
  cancelBooking,
  getListing,
  getMyBookings,
  getStoredAccessToken,
} from "@/lib/api";
import type { ApiListing, ApiBooking } from "@/types/listing-api";

interface Trip extends ApiBooking {
  listing: ApiListing | null;
}

type TripFilter = "all" | "upcoming" | "completed" | "cancelled";

function formatDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatPrice(value: number | string) {
  return `₹${Number(value).toLocaleString("en-IN")}`;
}

function getStatusStyle(status: string) {
  switch (status) {
    case "confirmed":
      return "bg-green-50 text-green-700";
    case "pending":
      return "bg-amber-50 text-amber-700";
    case "cancelled":
      return "bg-red-50 text-red-700";
    case "completed":
      return "bg-blue-50 text-blue-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

export default function TripsPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  const [trips, setTrips] = useState<Trip[]>([]);
  const [activeFilter, setActiveFilter] = useState<TripFilter>("all");
  const [loadingTrips, setLoadingTrips] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  const loadTrips = useCallback(async () => {
    const token = getStoredAccessToken();

    if (!token) {
      setTrips([]);
      setLoadingTrips(false);
      return;
    }

    setLoadingTrips(true);
    setError("");

    try {
      const bookings = await getMyBookings(token);

      const results = await Promise.all(
        bookings.map(async (booking) => {
          try {
            const listing = await getListing(booking.listing_id);
            return { ...booking, listing };
          } catch {
            return { ...booking, listing: null };
          }
        })
      );

      setTrips(results);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load your trips."
      );
    } finally {
      setLoadingTrips(false);
    }
  }, []);

  useEffect(() => {
    if (loading) return;

    let active = true;

    async function fetchTrips() {
      if (!user) {
        setTrips([]);
        setLoadingTrips(false);
        return;
      }

      const token = getStoredAccessToken();

      if (!token) {
        setTrips([]);
        setLoadingTrips(false);
        return;
      }

      setLoadingTrips(true);
      setError("");

      try {
        const bookings = await getMyBookings(token);

        const results = await Promise.all(
          bookings.map(async (booking) => {
            try {
              const listing = await getListing(booking.listing_id);
              return { ...booking, listing };
            } catch {
              return { ...booking, listing: null };
            }
          })
        );

        if (active) setTrips(results);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Unable to load your trips."
          );
        }
      } finally {
        if (active) setLoadingTrips(false);
      }
    }

    fetchTrips();

    return () => {
      active = false;
    };
  }, [loading, user]);

  async function handleCancel(bookingId: number) {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    const token = getStoredAccessToken();
    if (!token) {
      setError("Please log in again to cancel your booking.");
      return;
    }

    setCancellingId(bookingId);
    setError("");

    try {
      await cancelBooking(token, bookingId);
      await loadTrips();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to cancel this booking."
      );
    } finally {
      setCancellingId(null);
    }
  }

  const filteredTrips = trips.filter((trip) => {
    if (activeFilter === "upcoming") {
      return (
        ["pending", "confirmed"].includes(trip.status)
      );
    }

    if (activeFilter === "completed") {
      return trip.status === "completed";
    }

    if (activeFilter === "cancelled") {
      return trip.status === "cancelled";
    }

    return true;
  });

  const filters: { value: TripFilter; label: string }[] = [
    { value: "all", label: "All trips" },
    { value: "upcoming", label: "Upcoming" },
    { value: "completed", label: "Completed" },
    { value: "cancelled", label: "Cancelled" },
  ];

  if (loading || loadingTrips) {
    return (
      <main className="mx-auto flex min-h-[60vh] w-full max-w-6xl items-center justify-center px-6">
        <div className="flex items-center gap-3 text-gray-500">
          <LoaderCircle className="animate-spin" size={22} />
          Loading your trips...
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-6 text-center">
        <Plane size={44} className="text-[#FF385C]" />
        <h1 className="mt-5 text-3xl font-bold">Your trips await</h1>
        <p className="mt-3 text-gray-500">
          Log in to see and manage your reservations.
        </p>
        <Link
          href="/login"
          className="mt-6 rounded-xl bg-[#FF385C] px-8 py-3 font-semibold text-white hover:bg-[#e31c5f]"
        >
          Log in
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-5 py-10 sm:px-8">
      <div className="mb-9">
        <button
          type="button"
          onClick={() => {
            if (window.history.length > 1) {
              router.back();
            } else {
              router.push("/");
            }
          }}
          className="mb-6 inline-flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-[#FF385C] hover:text-[#FF385C]"
        >
          <ArrowLeft size={17} />
          Back
        </button>
        <p className="text-sm font-semibold uppercase tracking-wider text-[#FF385C]">
          Staybnb travel
        </p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight">Your trips</h1>
        <p className="mt-3 text-gray-500">
          Manage your reservations and keep your travel plans organized.
        </p>
      </div>

      <div className="mb-8 flex flex-wrap gap-2 border-b border-gray-200 pb-4">
        {filters.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() => setActiveFilter(filter.value)}
            className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
              activeFilter === filter.value
                ? "bg-[#222222] text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {error && (
        <div
          role="alert"
          className="mb-6 flex items-center justify-between rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            <XCircle size={18} />
          </button>
        </div>
      )}

      {filteredTrips.length === 0 ? (
        <div className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 px-6 text-center">
          <Plane size={45} className="text-gray-400" />
          <h2 className="mt-5 text-2xl font-bold">
            {trips.length === 0 ? "No trips yet" : "No trips in this category"}
          </h2>
          <p className="mt-2 max-w-md text-sm text-gray-500">
            {trips.length === 0
              ? "When you book a stay, your reservations will appear here."
              : "Try selecting another filter to see your reservations."}
          </p>
          {trips.length === 0 && (
            <Link
              href="/"
              className="mt-6 rounded-xl bg-[#FF385C] px-7 py-3 text-sm font-semibold text-white hover:bg-[#e31c5f]"
            >
              Explore stays
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {filteredTrips.map((trip) => {
            const listing = trip.listing;
            const imageUrl = listing?.images?.find(
              (image) => image.is_cover
            )?.image_url || listing?.images?.[0]?.image_url;

            return (
              <article
                key={trip.id}
                className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="grid md:grid-cols-[260px_1fr]">
                  <div className="relative min-h-[220px] bg-gray-100">
                    {imageUrl ? (
                      <Image
                        src={resolveImageUrl(imageUrl)}
                        alt={listing?.title || "Booked property"}
                        fill
                        sizes="(max-width: 768px) 100vw, 260px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full min-h-[220px] items-center justify-center text-gray-400">
                        <Plane size={38} />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col justify-between p-6">
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                            Booking #{trip.id}
                          </p>
                          <h2 className="mt-1 text-xl font-bold">
                            {listing?.title || `Listing #${trip.listing_id}`}
                          </h2>
                          <p className="mt-2 flex items-center gap-1 text-sm text-gray-500">
                            <MapPin size={15} />
                            {listing
                              ? `${listing.location}, ${listing.country}`
                              : "Property details unavailable"}
                          </p>
                        </div>

                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${getStatusStyle(trip.status)}`}
                        >
                          {trip.status}
                        </span>
                      </div>

                      <div className="mt-6 grid gap-4 sm:grid-cols-3">
                        <div className="flex items-center gap-3">
                          <CalendarDays className="text-gray-400" size={19} />
                          <div>
                            <p className="text-xs text-gray-400">Check-in</p>
                            <p className="text-sm font-semibold">
                              {formatDate(trip.check_in)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <CalendarDays className="text-gray-400" size={19} />
                          <div>
                            <p className="text-xs text-gray-400">Check-out</p>
                            <p className="text-sm font-semibold">
                              {formatDate(trip.check_out)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <Users className="text-gray-400" size={19} />
                          <div>
                            <p className="text-xs text-gray-400">Guests</p>
                            <p className="text-sm font-semibold">
                              {trip.guests} {trip.guests === 1 ? "guest" : "guests"}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 pt-5">
                      <div>
                        <p className="text-xs text-gray-400">
                          {trip.total_nights} nights · Total price
                        </p>
                        <p className="mt-1 text-lg font-bold">
                          {formatPrice(trip.total_price)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        {["pending", "confirmed"].includes(trip.status) && (
                          <button
                            type="button"
                            onClick={() => handleCancel(trip.id)}
                            disabled={cancellingId === trip.id}
                            className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                          >
                            {cancellingId === trip.id
                              ? "Cancelling..."
                              : "Cancel booking"}
                          </button>
                        )}

                        {listing && (
                          <Link
                            href={`/listings/${trip.listing_id}`}
                            className="flex items-center gap-2 rounded-xl bg-[#222222] px-5 py-3 text-sm font-semibold !text-white shadow-sm transition-all duration-200 hover:bg-[#444444] hover:shadow-md active:scale-[0.98]"
                          >
                            View stay
                            <ArrowRight size={15} />
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="mt-10 flex items-center justify-center gap-2 text-xs text-gray-400">
        <Moon size={14} />
        Your travel history is securely linked to your account.
      </div>
    </main>
  );
}
