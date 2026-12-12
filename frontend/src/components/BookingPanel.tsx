"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, Users } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthProvider";
import {
  createBooking,
  getListingAvailability,
  getStoredAccessToken,
} from "@/lib/api";
import type {
  ApiListing,
  ListingAvailability,
} from "@/types/listing-api";

interface BookingPanelProps {
  listing: ApiListing;
}

export default function BookingPanel({ listing }: BookingPanelProps) {
  const { user, loading } = useAuth();

  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(1);
  const [availability, setAvailability] = useState<ListingAvailability[]>([]);
  const [loadingAvailability, setLoadingAvailability] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const pricePerNight = Number(listing.price_per_night);

  useEffect(() => {
    let active = true;

    getListingAvailability(listing.id)
      .then((data) => {
        if (active) setAvailability(data);
      })
      .catch(() => {
        if (active) setError("Unable to load booking availability.");
      })
      .finally(() => {
        if (active) setLoadingAvailability(false);
      });

    return () => {
      active = false;
    };
  }, [listing.id]);

  const today = new Date();
  const localToday = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  const nights =
    checkIn && checkOut
      ? Math.max(
          0,
          Math.round(
            (new Date(checkOut + "T00:00:00").getTime() -
              new Date(checkIn + "T00:00:00").getTime()) /
              86400000
          )
        )
      : 0;

  const subtotal = nights * pricePerNight;

  const hasDateConflict =
    checkIn &&
    checkOut &&
    availability.some(
      (booking) =>
        checkIn < booking.check_out &&
        checkOut > booking.check_in
    );

  const handleBooking = async () => {
    setError("");
    setSuccess("");

    if (!user) {
      setError("Please log in before booking.");
      return;
    }

    if (user.role !== "guest") {
      setError("Only guest accounts can book properties.");
      return;
    }

    if (user.id === listing.host_id) {
      setError("You cannot book your own property.");
      return;
    }

    if (!checkIn || !checkOut || nights <= 0) {
      setError("Please select valid check-in and check-out dates.");
      return;
    }

    if (checkIn < localToday) {
      setError("Check-in cannot be in the past.");
      return;
    }


    if (guests > listing.max_guests) {
      setError("Guest count exceeds property capacity.");
      return;
    }

    if (loadingAvailability) {
      setError("Please wait while availability is checked.");
      return;
    }

    const token = getStoredAccessToken();

    if (!token) {
      setError("Your session has expired. Please log in again.");
      return;
    }

    setSubmitting(true);

    try {
      const booking = await createBooking(token, {
        listing_id: listing.id,
        check_in: checkIn,
        check_out: checkOut,
        guests,
      });

      const successMessage = `Booking request #${booking.id} created. Total: ₹${Number(
        booking.total_price
      ).toLocaleString("en-IN")}`;
      setSuccess(successMessage);
      toast.success("Booking request created", { description: successMessage });

      setCheckIn("");
      setCheckOut("");

      const updatedAvailability = await getListingAvailability(listing.id);
      setAvailability(updatedAvailability);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to create booking.";
      setError(message);
      toast.error("Unable to create booking", { description: message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="sticky top-24 rounded-2xl border border-gray-200 p-6 shadow-lg">
      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-bold">
          ₹{pricePerNight.toLocaleString("en-IN")}
        </span>
        <span className="text-sm text-gray-500">per night</span>
      </div>

      <div className="mt-5 rounded-xl border border-gray-300">
        <div className="border-b border-gray-300 p-4">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold">
            <CalendarDays size={18} />
            YOUR STAY
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs font-semibold text-gray-600">
              CHECK-IN
              <input
                type="date"
                value={checkIn}
                min={localToday}
                onChange={(event) => { setCheckIn(event.target.value); setError(""); setSuccess(""); }}
                className="mt-2 w-full rounded-lg border border-gray-300 p-2 text-sm text-gray-900"
              />
            </label>

            <label className="text-xs font-semibold text-gray-600">
              CHECK-OUT
              <input
                type="date"
                value={checkOut}
                min={checkIn || localToday}
                onChange={(event) => { setCheckOut(event.target.value); setError(""); setSuccess(""); }}
                className="mt-2 w-full rounded-lg border border-gray-300 p-2 text-sm text-gray-900"
              />
            </label>
          </div>
        </div>

        <div className="p-4">
          <label className="flex items-center gap-3 text-sm font-bold">
            <Users size={19} />
            GUESTS
          </label>

          <select
            value={guests}
            onChange={(event) => setGuests(Number(event.target.value))}
            className="mt-3 w-full rounded-lg border border-gray-300 p-3 text-sm"
          >
            {Array.from(
              { length: listing.max_guests },
              (_, index) => index + 1
            ).map((count) => (
              <option key={count} value={count}>
                {count} {count === 1 ? "guest" : "guests"}
              </option>
            ))}
          </select>

          <p className="mt-2 text-xs text-gray-500">
            Maximum {listing.max_guests} guests
          </p>
        </div>
      </div>

      {loadingAvailability && (
        <p className="mt-3 text-xs text-gray-500">
          Loading availability...
        </p>
      )}

      {!loadingAvailability && (
        <p className="mt-3 text-xs text-gray-500">
          {availability.length} existing reservation period(s) loaded.
        </p>
      )}

      {hasDateConflict && (
        <p className="mt-3 text-sm text-red-600">
          Selected dates overlap with an existing reservation.
        </p>
      )}

      {error && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {success && (
        <p role="status" className="mt-3 text-sm text-green-700">
          {success}
        </p>
      )}

      {nights > 0 && (
        <div className="mt-5 space-y-3 border-t border-gray-200 pt-4 text-sm">
          <div className="flex justify-between">
            <span>
              ₹{pricePerNight.toLocaleString("en-IN")} × {nights} nights
            </span>
            <span>₹{subtotal.toLocaleString("en-IN")}</span>
          </div>
          <div className="flex justify-between font-semibold">
            <span>Estimated total</span>
            <span>₹{subtotal.toLocaleString("en-IN")}</span>
          </div>
          <p className="text-xs text-gray-500">
            Please review your stay dates and guest details before confirming your reservation.
          </p>
        </div>
      )}

      {!loading && !user && (
        <Link
          href="/login"
          className="mt-5 block w-full rounded-xl bg-[#FF385C] px-5 py-4 text-center text-sm font-semibold text-white hover:bg-[#e31c5f]"
        >
          Log in to book
        </Link>
      )}

      {user && (
        <button
          type="button"
          onClick={handleBooking}
          disabled={submitting || loadingAvailability || Boolean(hasDateConflict) || !checkIn || !checkOut || nights <= 0}
          className="mt-5 w-full rounded-xl bg-[#FF385C] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#e31c5f] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Creating booking..." : "Reserve"}
        </button>
      )}

      <p className="mt-4 text-center text-xs text-gray-500">
        You won&apos;t be charged yet. Payment is simulated.
      </p>
    </div>
  );
}
