"use client";

import { useMemo, useState } from "react";
import { Search, MapPin, X } from "lucide-react";
import { toast } from "sonner";

interface SearchBarProps {
  destinations: {
    location: string;
    country: string;
  }[];
  onSearch: (filters: {
    location: string;
    checkIn: string;
    checkOut: string;
    guests: number;
  }) => void;
}

export default function SearchBar({
  onSearch,
  destinations: availableDestinations,
}: SearchBarProps) {
  const [location, setLocation] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(1);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const destinations = useMemo(() => {
    return Array.from(
      new Map(
        availableDestinations.map((destination) => [
          destination.location.toLowerCase(),
          destination,
        ])
      ).values()
    );
  }, [availableDestinations]);

  const suggestions = useMemo(() => {
    const query = location.trim().toLowerCase();

    if (!query) {
      return destinations.slice(0, 6);
    }

    return destinations
      .filter(
        (destination) =>
          destination.location.toLowerCase().includes(query) ||
          destination.country.toLowerCase().includes(query)
      )
      .slice(0, 7);
  }, [location, destinations]);

  function handleSearch() {
    const now = new Date();
    const today = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0"),
    ].join("-");

    if (checkIn && checkIn < today) {
      toast.error("Check-in cannot be in the past.");
      return;
    }

    if (Boolean(checkIn) !== Boolean(checkOut)) {
      toast.error("Select both check-in and check-out dates, or leave both empty.");
      return;
    }

    if (checkIn && checkOut && checkOut <= checkIn) {
      toast.error("Check-out must be after check-in.");
      return;
    }

    if (checkOut && checkOut < today) {
      toast.error("Check-out cannot be in the past.");
      return;
    }

    setShowSuggestions(false);
    onSearch({ location: location.trim(), checkIn, checkOut, guests });
  }

  function selectDestination(destination: string) {
    setLocation(destination);
    setShowSuggestions(false);
  }

  return (
    <section className="relative z-[40] mx-auto w-full max-w-6xl px-4 py-5 sm:px-6">
      <div className="flex flex-col items-stretch rounded-[2rem] border border-gray-200 md:rounded-full bg-white shadow-[0_4px_18px_rgba(0,0,0,0.10)] transition hover:shadow-[0_6px_22px_rgba(0,0,0,0.13)] md:flex-row md:items-center">
        <div className="relative flex-1 px-5 py-3">
          <label htmlFor="destination" className="block text-xs font-bold">
            Where
          </label>

          <div className="mt-1 flex items-center gap-2">
            <input
              id="destination"
              type="text"
              autoComplete="off"
              value={location}
              onFocus={() => setShowSuggestions(true)}
              onChange={(event) => {
                setLocation(event.target.value);
                setShowSuggestions(true);
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setShowSuggestions(false);
                }

                if (event.key === "Enter") {
                  event.preventDefault();

                  if (suggestions.length > 0) {
                    selectDestination(suggestions[0].location);
                  } else {
                    handleSearch();
                  }
                }
              }}
              placeholder="Search destinations"
              className="w-full border-none bg-transparent text-sm outline-none placeholder:text-gray-500"
            />

            {location && (
              <button
                type="button"
                aria-label="Clear destination"
                onClick={() => setLocation("")}
                className="rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-black"
              >
                <X size={15} />
              </button>
            )}
          </div>

          {showSuggestions && (
            <div className="absolute left-0 top-full z-50 mt-3 max-h-80 w-[min(360px,calc(100vw-32px))] overflow-y-auto rounded-2xl border border-gray-100 bg-white p-3 shadow-xl">
              <p className="px-3 pb-2 pt-1 text-xs font-semibold uppercase tracking-wide text-gray-400">
                {location.trim()
                  ? "Matching destinations"
                  : "Popular destinations"}
              </p>

              {suggestions.length > 0 ? (
                <div className="space-y-1">
                  {suggestions.map((destination) => (
                    <button
                      key={destination.location}
                      type="button"
                      onClick={() => selectDestination(destination.location)}
                      className="flex w-full items-center gap-3 rounded-xl p-3 text-left transition hover:bg-gray-50"
                    >
                      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-gray-100 text-[#FF385C]">
                        <MapPin size={19} />
                      </span>

                      <span>
                        <span className="block text-sm font-semibold text-gray-900">
                          {destination.location}
                        </span>
                        <span className="block text-xs text-gray-500">
                          {destination.country}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="px-3 py-5 text-sm text-gray-500">
                  No matching destination found.
                </p>
              )}
            </div>
          )}
        </div>

        <div className="hidden h-10 border-l border-gray-200 md:block" />

        <div className="flex-1 px-5 py-3">
          <label htmlFor="check-in" className="block text-xs font-bold">
            Check in
          </label>
          <input
            id="check-in"
            type="date"
            value={checkIn}
            onChange={(event) => setCheckIn(event.target.value)}
            className="mt-1 w-full bg-transparent text-sm outline-none"
          />
        </div>

        <div className="hidden h-10 border-l border-gray-200 md:block" />

        <div className="flex-1 px-5 py-3">
          <label htmlFor="check-out" className="block text-xs font-bold">
            Check out
          </label>
          <input
            id="check-out"
            type="date"
            min={checkIn || undefined}
            value={checkOut}
            onChange={(event) => setCheckOut(event.target.value)}
            className="mt-1 w-full bg-transparent text-sm outline-none"
          />
        </div>

        <div className="hidden h-10 border-l border-gray-200 md:block" />

        <div className="flex items-center justify-between gap-3 px-5 py-3 md:w-48">
          <div className="min-w-0 flex-1">
            <label htmlFor="guests" className="block text-xs font-bold">
              Who
            </label>
            <select
              id="guests"
              value={guests}
              onChange={(event) => setGuests(Number(event.target.value))}
              className="mt-1 w-full bg-transparent text-sm outline-none"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((count) => (
                <option key={count} value={count}>
                  {count} {count === 1 ? "guest" : "guests"}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleSearch}
            aria-label="Search stays"
            className="grid size-12 shrink-0 place-items-center rounded-full bg-[#FF385C] text-white transition hover:bg-[#e31c5f]"
          >
            <Search size={21} />
          </button>
        </div>
      </div>
    </section>
  );
}
