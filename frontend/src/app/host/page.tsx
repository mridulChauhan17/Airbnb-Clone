
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Home,
  Loader2,
  MapPin,
  Plus,
  Wallet,
  Pencil,
  Trash2,
  RefreshCw,
  X,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/context/AuthProvider";
import {
  getStoredAccessToken,
  getMyListings,
  getHostReservations,
  deactivateListing,
  reactivateListing,
  confirmBooking,
  rejectBooking,
} from "@/lib/api";
import type { ApiListing, ApiBooking } from "@/types/listing-api";
import { resolveImageUrl } from "@/lib/images";

function formatDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatPrice(value: number) {
  return `\u20B9${Number(value).toLocaleString("en-IN")}`;
}

export default function HostDashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading, becomeHost } = useAuth();

  const [listings, setListings] = useState<ApiListing[]>([]);
  const [reservations, setReservations] = useState<ApiBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [onboardingLoading, setOnboardingLoading] = useState(false);
  const [onboardingError, setOnboardingError] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
  const [bookingActionLoadingId, setBookingActionLoadingId] = useState<number | null>(null);

  async function handleDeactivate(listingId: number) {
    const confirmed = window.confirm(
      "Are you sure you want to deactivate this property? It will no longer be available for new bookings."
    );

    if (!confirmed) return;

    const token = getStoredAccessToken();

    if (!token) {
      router.replace("/login");
      return;
    }

    setActionLoadingId(listingId);
    setError("");

    try {
      await deactivateListing(token, listingId);

      setListings((current) =>
        current.map((listing) =>
          listing.id === listingId
            ? { ...listing, is_active: false }
            : listing
        )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to deactivate this property."
      );
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleReactivate(listingId: number) {
    const confirmed = window.confirm(
      "Reactivate this property? It will become visible in public search and available for new bookings."
    );

    if (!confirmed) return;

    const token = getStoredAccessToken();

    if (!token) {
      router.replace("/login");
      return;
    }

    setActionLoadingId(listingId);
    setError("");

    try {
      const updatedListing = await reactivateListing(token, listingId);

      setListings((current) =>
        current.map((listing) =>
          listing.id === listingId ? updatedListing : listing
        )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to reactivate this property."
      );
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleBookingAction(
    bookingId: number,
    action: "confirm" | "reject"
  ) {
    if (
      action === "reject" &&
      !window.confirm("Are you sure you want to reject this reservation?")
    ) {
      return;
    }

    const token = getStoredAccessToken();

    if (!token) {
      router.replace("/login");
      return;
    }

    setBookingActionLoadingId(bookingId);
    setError("");

    try {
      const updatedBooking =
        action === "confirm"
          ? await confirmBooking(token, bookingId)
          : await rejectBooking(token, bookingId);

      setReservations((current) =>
        current.map((booking) =>
          booking.id === bookingId ? updatedBooking : booking
        )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `Unable to ${action} this reservation.`
      );
    } finally {
      setBookingActionLoadingId(null);
    }
  }

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.replace("/login?next=%2Fhost");
      return;
    }

    if (user.role !== "host") {
      return;
    }

    let active = true;

    async function loadDashboard() {
      try {
        const token = getStoredAccessToken();

        if (!token) {
          router.replace("/login");
          return;
        }

        const [myListings, myReservations] = await Promise.all([
          getMyListings(token),
          getHostReservations(token),
        ]);

        if (active) {
          setListings(myListings);
          setReservations(myReservations);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load your host dashboard."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadDashboard();

    return () => {
      active = false;
    };
  }, [authLoading, user, router]);

  const pendingCount = reservations.filter(
    (booking) => booking.status === "pending"
  ).length;

  const confirmedCount = reservations.filter(
    (booking) => booking.status === "confirmed"
  ).length;

  const listingMap = new Map(
    listings.map((listing) => [listing.id, listing])
  );

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="animate-spin text-[#FF385C]" size={30} />
      </div>
    );
  }

  if (!user) return null;

  if (user.role === "admin") {
    return (
      <>
        <Navbar />
        <main className="flex min-h-[65vh] items-center justify-center bg-[#fafafa] px-5 py-12">
          <div className="max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
            <h1 className="text-2xl font-bold text-[#222222]">Admin account</h1>
            <p className="mt-3 text-sm text-gray-600">
              Admin accounts cannot be converted into host accounts.
            </p>
            <Link href="/" className="mt-6 inline-flex rounded-xl bg-[#FF385C] px-5 py-3 text-sm font-semibold text-white">
              Return home
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (user.role === "guest") {
    return (
      <>
        <Navbar />
        <main className="flex min-h-[70vh] items-center justify-center bg-[#fafafa] px-5 py-12">
          <div className="w-full max-w-xl rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm sm:p-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#fff0f2] text-3xl">
              ðŸ¡
            </div>
            <p className="mt-6 text-sm font-semibold tracking-wider text-[#FF385C]">
              BECOME A HOST
            </p>
            <h1 className="mt-2 text-3xl font-bold text-[#222222]">
              Start hosting with Staybnb
            </h1>
            <p className="mt-4 text-sm leading-6 text-gray-600">
              Share your space, welcome guests and manage your property
              reservations from your own host dashboard.
            </p>

            {onboardingError && (
              <p role="alert" className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {onboardingError}
              </p>
            )}

            <button
              type="button"
              disabled={onboardingLoading}
              onClick={async () => {
                setOnboardingError("");
                setOnboardingLoading(true);
                try {
                  await becomeHost();
                } catch (err) {
                  setOnboardingError(
                    err instanceof Error ? err.message : "Unable to activate host account."
                  );
                } finally {
                  setOnboardingLoading(false);
                }
              }}
              className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF385C] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#e31c5f] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {onboardingLoading && <Loader2 size={18} className="animate-spin" />}
              {onboardingLoading ? "Activating host account..." : "Become a host"}
            </button>

            <p className="mt-4 text-xs text-gray-500">
              Your existing account will be upgraded. You do not need to register again.
            </p>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#fafafa]">
        <div className="mx-auto max-w-[1450px] px-5 py-10 lg:px-10">

          {/* Dashboard welcome and action buttons */}
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-[#FF385C]">
                HOST WORKSPACE
              </p>

              <h1 className="mt-2 text-3xl font-bold text-[#222222]">
                Welcome, {user.full_name.split(" ")[0]}
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                Manage your properties and guest reservations.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/host/new"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF385C] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#e31c5f]"
              >
                <Plus size={18} />
                Add property
              </Link>

              <Link
                href="#properties"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-800 transition hover:bg-gray-50"
              >
                <Home size={18} />
                View my properties
              </Link>
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div
              role="alert"
              className="mt-8 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {error}
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="ml-3 font-semibold underline"
              >
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <Loader2 className="animate-spin text-[#FF385C]" size={32} />
            </div>
          ) : (
            <>
              {/* Dashboard statistics */}
              <section className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

                <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">My properties</span>
                    <Home className="text-[#FF385C]" size={21} />
                  </div>
                  <p className="mt-4 text-3xl font-bold">{listings.length}</p>
                  <p className="mt-1 text-xs text-gray-500">Your listings</p>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Reservations</span>
                    <CalendarDays className="text-blue-500" size={21} />
                  </div>
                  <p className="mt-4 text-3xl font-bold">
                    {reservations.length}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    All guest reservations
                  </p>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Pending requests</span>
                    <Clock3 className="text-amber-500" size={21} />
                  </div>
                  <p className="mt-4 text-3xl font-bold">{pendingCount}</p>
                  <p className="mt-1 text-xs text-gray-500">
                    Awaiting your response
                  </p>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Confirmed bookings</span>
                    <CheckCircle2 className="text-green-600" size={21} />
                  </div>
                  <p className="mt-4 text-3xl font-bold">{confirmedCount}</p>
                  <p className="mt-1 text-xs text-gray-500">
                    Successfully confirmed
                  </p>
                </div>

              </section>

              {/* Your properties */}
              <section id="properties" className="mt-12 scroll-mt-28">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-[#222222]">
                      Your properties
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Listings associated with your host account.
                    </p>
                  </div>

                  <span className="text-sm font-semibold text-gray-500">
                    {listings.length} properties
                  </span>
                </div>

                {listings.length === 0 ? (
                  <div className="mt-5 rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
                    <Home className="mx-auto text-gray-400" size={38} />

                    <h3 className="mt-4 text-lg font-semibold">
                      Your hosting journey starts here
                    </h3>

                    <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                      You do not have any properties yet. Your first property
                      will appear here when you create a listing.
                    </p>

                    <Link
                      href="/host/new"
                      className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#FF385C] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#e31c5f]"
                    >
                      <Plus size={18} />
                      Add your first property
                    </Link>
                  </div>
                ) : (
                  <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {listings.map((listing) => {
                      const coverImage =
                        listing.images.find((image) => image.is_cover) ??
                        listing.images[0];

                      return (
                        <article
                          key={listing.id}
                          className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
                        >
                          <div className="relative aspect-[16/10] bg-gray-100">
                            {coverImage ? (
                              <Image
                                src={resolveImageUrl(coverImage.image_url)}
                                alt={listing.title}
                                fill
                                sizes="(max-width: 768px) 100vw, 33vw"
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center">
                                <Home className="text-gray-400" size={36} />
                              </div>
                            )}
                          </div>

                          <div className="p-5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h3 className="font-semibold text-[#222222]">
                                {listing.title}
                              </h3>

                              <span
                                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                  listing.is_active
                                    ? "bg-green-100 text-green-700"
                                    : "bg-gray-100 text-gray-600"
                                }`}
                              >
                                {listing.is_active ? "Active" : "Inactive"}
                              </span>
                            </div>

                            <p className="mt-2 flex items-center gap-1 text-sm text-gray-500">
                              <MapPin size={15} />
                              {listing.location}, {listing.country}
                            </p>

                            <p className="mt-3 text-sm">
                              <strong>
                                {formatPrice(listing.price_per_night)}
                              </strong>{" "}
                              <span className="text-gray-500">per night</span>
                            </p>

                            <Link
                              href={`/listings/${listing.id}`}
                              className="mt-4 inline-block text-sm font-semibold text-[#FF385C] hover:underline"
                            >
                              View property
                            </Link>

                            <div className="mt-5 flex flex-wrap gap-2 border-t border-gray-100 pt-4">
                              <Link
                                href={`/host/edit/${listing.id}`}
                                className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                              >
                                <Pencil size={15} />
                                Edit
                              </Link>

                              {!listing.is_active && (
                                <button
                                  type="button"
                                  onClick={() => handleReactivate(listing.id)}
                                  disabled={actionLoadingId === listing.id}
                                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-green-200 px-4 py-2 text-sm font-semibold text-green-700 transition hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  {actionLoadingId === listing.id ? (
                                    <Loader2 size={15} className="animate-spin" />
                                  ) : (
                                    <RefreshCw size={15} />
                                  )}
                                  Reactivate
                                </button>
                              )}

                              {listing.is_active && (
                                <button
                                  type="button"
                                  onClick={() => handleDeactivate(listing.id)}
                                  disabled={actionLoadingId === listing.id}
                                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  {actionLoadingId === listing.id ? (
                                    <Loader2 size={15} className="animate-spin" />
                                  ) : (
                                    <Trash2 size={15} />
                                  )}
                                  Deactivate
                                </button>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Guest reservations */}
              <section id="reservations" className="mt-12 scroll-mt-28">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-[#222222]">
                      Guest reservations
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Review bookings made for your properties.
                    </p>
                  </div>

                  <Wallet className="text-gray-500" size={22} />
                </div>

                {reservations.length === 0 ? (
                  <div className="mt-5 rounded-2xl border border-gray-200 bg-white px-6 py-12 text-center">
                    <CalendarDays
                      className="mx-auto text-gray-400"
                      size={36}
                    />

                    <h3 className="mt-3 font-semibold">
                      No reservations yet
                    </h3>

                    <p className="mt-2 text-sm text-gray-500">
                      Guest bookings for your properties will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="mt-5 overflow-hidden rounded-2xl border border-gray-200 bg-white">
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[1050px] text-left text-sm">
                        <thead className="border-b border-gray-200 bg-gray-50 text-gray-500">
                          <tr>
                            <th className="px-5 py-4 font-semibold">Guest</th>
                            <th className="px-5 py-4 font-semibold">Property</th>
                            <th className="px-5 py-4 font-semibold">Dates</th>
                            <th className="px-5 py-4 font-semibold">Guests</th>
                            <th className="px-5 py-4 font-semibold">Total</th>
                            <th className="px-5 py-4 font-semibold">Status</th>
                            <th className="px-5 py-4 font-semibold">Actions</th>
                          </tr>
                        </thead>

                        <tbody>
                          {reservations.map((booking) => {
                            const listing = listingMap.get(booking.listing_id);
                            const isProcessing =
                              bookingActionLoadingId === booking.id;

                            return (
                              <tr
                                key={booking.id}
                                className="border-b border-gray-100 last:border-0"
                              >
                                <td className="px-5 py-4">
                                  <div className="flex items-center gap-3">
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-sm font-semibold text-gray-700">
                                      {booking.guest.full_name
                                        .split(" ")
                                        .map((part) => part[0])
                                        .slice(0, 2)
                                        .join("")
                                        .toUpperCase()}
                                    </div>

                                    <span className="font-medium text-gray-900">
                                      {booking.guest.full_name}
                                    </span>
                                  </div>
                                </td>

                                <td className="px-5 py-4 font-medium">
                                  {listing?.title ?? `Property #${booking.listing_id}`}
                                </td>

                                <td className="px-5 py-4 whitespace-nowrap text-gray-600">
                                  {formatDate(booking.check_in)}{" \u2013 "}
                                  {formatDate(booking.check_out)}
                                </td>

                                <td className="px-5 py-4">
                                  {booking.guests}
                                </td>

                                <td className="px-5 py-4 font-semibold">
                                  {formatPrice(booking.total_price)}
                                </td>

                                <td className="px-5 py-4">
                                  <span
                                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                                      booking.status === "confirmed"
                                        ? "bg-green-100 text-green-700"
                                        : booking.status === "pending"
                                          ? "bg-amber-100 text-amber-700"
                                          : "bg-gray-100 text-gray-700"
                                    }`}
                                  >
                                    {booking.status}
                                  </span>
                                </td>

                                <td className="px-5 py-4">
                                  {booking.status === "pending" ? (
                                    <div className="flex items-center gap-2">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleBookingAction(booking.id, "confirm")
                                        }
                                        disabled={isProcessing}
                                        className="inline-flex items-center gap-1 rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                                      >
                                        {isProcessing ? (
                                          <Loader2
                                            size={14}
                                            className="animate-spin"
                                          />
                                        ) : (
                                          <CheckCircle2 size={14} />
                                        )}
                                        Confirm
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleBookingAction(booking.id, "reject")
                                        }
                                        disabled={isProcessing}
                                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                      >
                                        <X size={14} />
                                        Reject
                                      </button>
                                    </div>
                                  ) : (
                                    <span className="text-xs text-gray-400">
                                      No actions
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}

