"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Search,
  Home,
  MapPin,
  User,
  BedDouble,
  Users,
  Loader2,
  RefreshCw,
  Ban,
  CheckCircle2,
  X,
} from "lucide-react";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/context/AuthProvider";
import {
  getStoredAccessToken,
  getAllListingsForAdmin,
  deactivateListing,
  reactivateListing,
} from "@/lib/api";
import { resolveImageUrl } from "@/lib/images";
import type { ApiListing } from "@/types/listing-api";

type FilterType = "all" | "active" | "inactive";

function formatPrice(value: number) {
  return `₹${Number(value).toLocaleString("en-IN")}`;
}

export default function AdminPropertiesPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [listings, setListings] = useState<ApiListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");
  const [selected, setSelected] = useState<ApiListing | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  const loadListings = useCallback(async () => {
    const token = getStoredAccessToken();

    if (!token) {
      router.replace("/login");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data = await getAllListingsForAdmin(token);
      setListings(data);
      setSelected((current) =>
        current ? data.find((item) => item.id === current.id) ?? null : null
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load properties."
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (user.role !== "admin") {
      router.replace("/");
      return;
    }

    void loadListings();
  }, [authLoading, user, router, loadListings]);

  const filteredListings = useMemo(() => {
    const term = search.trim().toLowerCase();

    return listings.filter((listing) => {
      const matchesFilter =
        filter === "all" ||
        (filter === "active" && listing.is_active) ||
        (filter === "inactive" && !listing.is_active);

      const matchesSearch =
        !term ||
        listing.title.toLowerCase().includes(term) ||
        listing.location.toLowerCase().includes(term) ||
        listing.country.toLowerCase().includes(term) ||
        (listing.host?.full_name ?? "").toLowerCase().includes(term);

      return matchesFilter && matchesSearch;
    });
  }, [listings, search, filter]);

  async function handleStatusChange(listing: ApiListing) {
    const action = listing.is_active ? "deactivate" : "reactivate";

    const confirmed = window.confirm(
      listing.is_active
        ? `Remove "${listing.title}" from public listings? Existing booking history will be preserved.`
        : `Reactivate "${listing.title}" and make it publicly available again?`
    );

    if (!confirmed) return;

    const token = getStoredAccessToken();

    if (!token) {
      router.replace("/login");
      return;
    }

    setActionLoading(listing.id);
    setError("");

    try {
      if (action === "deactivate") {
        await deactivateListing(token, listing.id);
      } else {
        await reactivateListing(token, listing.id);
      }

      await loadListings();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update property status."
      );
    } finally {
      setActionLoading(null);
    }
  }

  if (authLoading || (loading && !listings.length)) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="animate-spin text-[#FF385C]" size={32} />
      </div>
    );
  }

  if (!user || user.role !== "admin") return null;

  const activeCount = listings.filter((item) => item.is_active).length;
  const inactiveCount = listings.length - activeCount;

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#f7f7f7] px-4 py-8 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-[#FF385C]"
          >
            <ArrowLeft size={17} />
            Back to Staybnb
          </Link>

          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-[#FF385C]">
                Staybnb Administration
              </p>
              <h1 className="mt-2 text-3xl font-bold text-[#222222]">
                Property Management
              </h1>
              <p className="mt-2 text-sm text-gray-500">
                Review and manage properties listed by all hosts.
              </p>
            </div>

            <button
              onClick={() => void loadListings()}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>

          <div className="mb-7 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <p className="text-sm text-gray-500">Total properties</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">
                {listings.length}
              </p>
            </div>
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <p className="text-sm text-gray-500">Active properties</p>
              <p className="mt-2 text-3xl font-bold text-green-600">
                {activeCount}
              </p>
            </div>
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <p className="text-sm text-gray-500">Inactive properties</p>
              <p className="mt-2 text-3xl font-bold text-gray-500">
                {inactiveCount}
              </p>
            </div>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="mb-6 flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                size={19}
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search property, location or host..."
                className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-[#FF385C]"
              />
            </div>

            <div className="flex gap-2">
              {(["all", "active", "inactive"] as FilterType[]).map((value) => (
                <button
                  key={value}
                  onClick={() => setFilter(value)}
                  className={`rounded-xl px-4 py-3 text-sm font-semibold capitalize ${
                    filter === value
                      ? "bg-[#222222] text-white"
                      : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {value}
                </button>
              ))}
            </div>
          </div>

          {loading && (
            <div className="mb-5 flex items-center gap-2 text-sm text-gray-500">
              <Loader2 size={17} className="animate-spin" />
              Refreshing properties...
            </div>
          )}

          {!loading && filteredListings.length === 0 ? (
            <div className="rounded-2xl border border-gray-100 bg-white px-5 py-16 text-center">
              <Home className="mx-auto text-gray-300" size={38} />
              <h2 className="mt-4 text-lg font-semibold text-gray-800">
                No properties found
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                Try changing your search or filter.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filteredListings.map((listing) => {
                const cover =
                  listing.images.find((image) => image.is_cover) ??
                  listing.images[0];

                const imageUrl = cover
                  ? resolveImageUrl(cover.image_url)
                  : "";

                return (
                  <article
                    key={listing.id}
                    className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
                  >
                    <button
                      onClick={() => setSelected(listing)}
                      className="block w-full text-left"
                    >
                      <div className="relative h-52 bg-gray-100">
                        {imageUrl ? (
                          <Image
                            src={imageUrl}
                            alt={listing.title}
                            fill
                            unoptimized
                            className="object-cover"
                            sizes="(max-width: 768px) 100vw, 33vw"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-gray-400">
                            <Home size={38} />
                          </div>
                        )}

                        <span
                          className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-bold ${
                            listing.is_active
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-800 text-white"
                          }`}
                        >
                          {listing.is_active ? "Active" : "Inactive"}
                        </span>
                      </div>

                      <div className="p-5">
                        <h2 className="line-clamp-1 font-bold text-gray-900">
                          {listing.title}
                        </h2>
                        <p className="mt-2 flex items-center gap-1 text-sm text-gray-500">
                          <MapPin size={15} />
                          {listing.location}, {listing.country}
                        </p>
                        <p className="mt-3 text-sm font-semibold text-gray-900">
                          {formatPrice(listing.price_per_night)}
                          <span className="font-normal text-gray-500">
                            {" "} / night
                          </span>
                        </p>
                        <p className="mt-3 flex items-center gap-2 text-sm text-gray-500">
                          <User size={15} />
                          Host: {listing.host?.full_name ?? "Unknown host"}
                        </p>
                      </div>
                    </button>

                    <div className="border-t border-gray-100 p-4">
                      <button
                        onClick={() => void handleStatusChange(listing)}
                        disabled={actionLoading === listing.id}
                        className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold disabled:opacity-50 ${
                          listing.is_active
                            ? "bg-red-50 text-red-600 hover:bg-red-100"
                            : "bg-green-50 text-green-700 hover:bg-green-100"
                        }`}
                      >
                        {actionLoading === listing.id ? (
                          <Loader2 size={17} className="animate-spin" />
                        ) : listing.is_active ? (
                          <Ban size={17} />
                        ) : (
                          <CheckCircle2 size={17} />
                        )}
                        {listing.is_active ? "Remove Property" : "Reactivate Property"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {selected && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <h2 className="text-lg font-bold text-gray-900">
                Property details
              </h2>
              <button
                onClick={() => setSelected(null)}
                className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-5">
              {(() => {
                const cover =
                  selected.images.find((image) => image.is_cover) ??
                  selected.images[0];
                const imageUrl = cover
                  ? resolveImageUrl(cover.image_url)
                  : "";

                return imageUrl ? (
                  <div className="relative mb-5 h-64 overflow-hidden rounded-xl">
                    <Image
                      src={imageUrl}
                      alt={selected.title}
                      fill
                      unoptimized
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 672px"
                    />
                  </div>
                ) : null;
              })()}

              <h3 className="text-2xl font-bold text-gray-900">
                {selected.title}
              </h3>
              <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                <MapPin size={16} />
                {selected.location}, {selected.country}
              </p>

              <p className="mt-4 text-lg font-bold text-gray-900">
                {formatPrice(selected.price_per_night)}{" "}
                <span className="text-sm font-normal text-gray-500">
                  per night
                </span>
              </p>

              <div className="mt-5 grid grid-cols-2 gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-3">
                <p className="text-sm text-gray-600">
                  <BedDouble size={17} className="mb-2" />
                  {selected.bedrooms} bedrooms
                </p>
                <p className="text-sm text-gray-600">
                  <Users size={17} className="mb-2" />
                  {selected.max_guests} guests
                </p>
                <p className="text-sm text-gray-600">
                  <Home size={17} className="mb-2" />
                  {selected.property_type}
                </p>
              </div>

              <div className="mt-5">
                <h4 className="font-semibold text-gray-900">Host</h4>
                <p className="mt-1 text-sm text-gray-600">
                  {selected.host?.full_name ?? "Unknown host"}
                </p>
                <p className="text-xs text-gray-400">
                  Host ID: {selected.host_id} · Property ID: {selected.id}
                </p>
              </div>

              <div className="mt-5">
                <h4 className="font-semibold text-gray-900">Description</h4>
                <p className="mt-2 whitespace-pre-line text-sm leading-6 text-gray-600">
                  {selected.description}
                </p>
              </div>

              <button
                onClick={() => {
                  void handleStatusChange(selected);
                }}
                disabled={actionLoading === selected.id}
                className={`mt-6 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 font-bold disabled:opacity-50 ${
                  selected.is_active
                    ? "bg-red-600 text-white hover:bg-red-700"
                    : "bg-green-600 text-white hover:bg-green-700"
                }`}
              >
                {selected.is_active ? "Remove Property" : "Reactivate Property"}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
}
