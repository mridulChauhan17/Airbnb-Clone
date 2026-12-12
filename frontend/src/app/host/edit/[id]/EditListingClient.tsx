"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/context/AuthProvider";
import {
  getListing,
  getAmenities,
  getStoredAccessToken,
  updateListing,
  uploadListingImages,
} from "@/lib/api";
import { listingCategories, type ApiAmenity, type ApiListing } from "@/types/listing-api";
import { resolveImageUrl } from "@/lib/images";

const propertyTypes = [
  "Apartment",
  "House",
  "Villa",
  "Cottage",
  "Cabin",
  "Guesthouse",
  "Hotel",
  "Other",
];

export default function EditListingPage() {
  const params = useParams<{ id: string }>();
  const listingId = Number(params.id);
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [listing, setListing] = useState<ApiListing | null>(null);
  const [amenities, setAmenities] = useState<ApiAmenity[]>([]);
  const [selectedAmenities, setSelectedAmenities] = useState<number[]>([]);
  const [amenitiesLoading, setAmenitiesLoading] = useState(true);
  const [pageLoading, setPageLoading] = useState(true);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [country, setCountry] = useState("India");
  const [price, setPrice] = useState("");
  const [guests, setGuests] = useState("");
  const [bedrooms, setBedrooms] = useState("");
  const [beds, setBeds] = useState("");
  const [bathrooms, setBathrooms] = useState("");
  const [propertyType, setPropertyType] = useState("Apartment");
  const [category, setCategory] = useState("");
  const [imageText, setImageText] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [filePreviews, setFilePreviews] = useState<{ name: string; url: string }[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const imageUrls = imageText
    .split(/\r?\n/)
    .map((url) => url.trim())
    .filter((url) => {
      try {
        const parsed = new URL(url);
        return url.startsWith("/uploads/") || parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    });

  useEffect(() => {
    const previews = selectedFiles.map((file) => ({
      name: file.name,
      url: URL.createObjectURL(file),
    }));
    setFilePreviews(previews);

    return () => previews.forEach((preview) => URL.revokeObjectURL(preview.url));
  }, [selectedFiles]);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (user.role !== "host") {
      router.replace("/");
      return;
    }

    if (!Number.isInteger(listingId) || listingId <= 0) {
      router.replace("/host");
      return;
    }

    let active = true;

    async function loadData() {
      try {
        const token = getStoredAccessToken();

        if (!token) {
          router.replace("/login");
          return;
        }

        const [property, availableAmenities] = await Promise.all([
          getListing(listingId),
          getAmenities(),
        ]);

        const currentUser = user;

        if (!currentUser || property.host_id !== currentUser.id) {
          throw new Error("You cannot edit another host's property.");
        }

        if (!active) return;

        setListing(property);
        setAmenities(availableAmenities);
        setTitle(property.title);
        setDescription(property.description);
        setLocation(property.location);
        setCountry(property.country);
        setPrice(String(property.price_per_night));
        setGuests(String(property.max_guests));
        setBedrooms(String(property.bedrooms));
        setBeds(String(property.beds));
        setBathrooms(String(property.bathrooms));
        setPropertyType(property.property_type);
        setCategory(property.category ?? "");
        setSelectedAmenities(property.amenities.map((item) => item.id));
        setImageText(property.images.map((image) => image.image_url).join("\n"));
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Unable to load this property."
          );
        }
      } finally {
        if (active) {
          setPageLoading(false);
          setAmenitiesLoading(false);
        }
      }
    }

    void loadData();

    return () => {
      active = false;
    };
  }, [authLoading, user, router, listingId]);

  function toggleAmenity(id: number) {
    setSelectedAmenities((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const token = getStoredAccessToken();

    if (!token) {
      setError("Your session has expired. Please log in again.");
      return;
    }

    if (imageText.trim() && imageUrls.length === 0) {
      setError("Please enter valid image URLs, or clear the photo field.");
      return;
    }

    if (selectedFiles.length > 10) {
      setError("You can upload a maximum of 10 photos at once.");
      return;
    }

    const invalidFile = selectedFiles.find(
      (file) =>
        !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type) ||
        file.size > 20 * 1024 * 1024
    );

    if (invalidFile) {
      setError("Use JPG, PNG, WebP or GIF images, each no larger than 20 MB.");
      return;
    }

    setSubmitting(true);

    try {
      await updateListing(token, listingId, {
        title: title.trim(),
        description: description.trim(),
        location: location.trim(),
        country: country.trim(),
        price_per_night: Number(price),
        max_guests: Number(guests),
        bedrooms: Number(bedrooms),
        beds: Number(beds),
        bathrooms: Number(bathrooms),
        property_type: propertyType,
        category: category as (typeof listingCategories)[number],
        amenities: selectedAmenities,
        image_urls: imageUrls,
      });

      if (selectedFiles.length > 0) {
        await uploadListingImages(token, listingId, selectedFiles);
      }

      router.push("/host");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update your property."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (authLoading || !user || user.role !== "host" || pageLoading) {
    return (
      <main className="min-h-screen bg-[#fafafa]">
        <Navbar />
        <div className="flex min-h-[60vh] items-center justify-center gap-3 text-gray-500">
          <Loader2 className="animate-spin text-rose-500" size={24} />
          Loading property details...
        </div>
      </main>
    );
  }

  if (!listing || error) {
    return (
      <main className="min-h-screen bg-[#fafafa]">
        <Navbar />
        <div className="mx-auto max-w-3xl px-5 py-20 text-center">
          <p className="text-red-600">{error || "Property not found."}</p>
          <Link href="/host" className="mt-5 inline-block font-semibold text-rose-500">
            Back to host dashboard
          </Link>
        </div>
        <Footer />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fafafa]">
      <Navbar />

      <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8">

        <Link href="/host" className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-black">
          <span aria-hidden="true">←</span> Back to host dashboard
        </Link>

        <div className="mb-9">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-rose-500">
            Host your property
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Edit your listing
          </h1>
          <p className="mt-3 text-gray-500">
            Update your property information, amenities, pricing and photos.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-semibold text-gray-900">1. Property details</h2>
            <div className="mt-6 space-y-5">
              <div>
                <label htmlFor="title" className="mb-2 block text-sm font-medium text-gray-700">Property title</label>
                <input id="title" required minLength={5} maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100" />
              </div>

              <div>
                <label htmlFor="description" className="mb-2 block text-sm font-medium text-gray-700">Description</label>
                <textarea id="description" required minLength={20} rows={5} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full resize-y rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100" />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="location" className="mb-2 block text-sm font-medium text-gray-700">City or location</label>
                  <input id="location" required minLength={2} value={location} onChange={(e) => setLocation(e.target.value)} className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100" />
                </div>
                <div>
                  <label htmlFor="country" className="mb-2 block text-sm font-medium text-gray-700">Country</label>
                  <input id="country" required minLength={2} value={country} onChange={(e) => setCountry(e.target.value)} className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100" />
                </div>
              </div>

              <div>
                <label htmlFor="propertyType" className="mb-2 block text-sm font-medium text-gray-700">Property type</label>
                <select id="propertyType" value={propertyType} onChange={(e) => setPropertyType(e.target.value)} className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100">
                  {propertyTypes.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                  {!propertyTypes.includes(propertyType) && (
                    <option value={propertyType}>{propertyType}</option>
                  )}
                </select>
              </div>

              <div className="mt-5">
                <label htmlFor="category" className="mb-2 block text-sm font-medium text-gray-700">Listing category</label>
                <select
                  id="category"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
                >
                  <option value="">Choose a category</option>
                  {listingCategories.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-semibold text-gray-900">2. Guests and rooms</h2>
            <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-4">
              {[
                { label: "Maximum guests", value: guests, setter: setGuests, min: 1 },
                { label: "Bedrooms", value: bedrooms, setter: setBedrooms, min: 0 },
                { label: "Beds", value: beds, setter: setBeds, min: 0 },
                { label: "Bathrooms", value: bathrooms, setter: setBathrooms, min: 0.5, step: 0.5 },
              ].map((field) => (
                <div key={field.label}>
                  <label className="mb-2 block text-sm font-medium text-gray-700">{field.label}</label>
                  <input type="number" required min={field.min} max={100} step={field.step ?? 1} value={field.value} onChange={(e) => field.setter(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-3 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100" />
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-semibold text-gray-900">3. Pricing</h2>
            <div className="mt-6 max-w-sm">
              <label htmlFor="price" className="mb-2 block text-sm font-medium text-gray-700">Price per night (INR)</label>
              <div className="flex overflow-hidden rounded-xl border border-gray-300 focus-within:border-rose-500 focus-within:ring-2 focus-within:ring-rose-100">
                <span className="flex items-center border-r border-gray-200 bg-gray-50 px-4 text-gray-600">₹</span>
                <input id="price" type="number" required min="1" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full px-4 py-3 outline-none" />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-semibold text-gray-900">4. Amenities</h2>
            {amenitiesLoading ? (
              <p className="mt-6 text-sm text-gray-500">Loading amenities...</p>
            ) : (
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {amenities.map((amenity) => (
                  <label key={amenity.id} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${selectedAmenities.includes(amenity.id) ? "border-rose-400 bg-rose-50" : "border-gray-200 hover:border-gray-400"}`}>
                    <input type="checkbox" checked={selectedAmenities.includes(amenity.id)} onChange={() => toggleAmenity(amenity.id)} className="h-4 w-4 accent-rose-500" />
                    <span className="text-sm font-medium text-gray-700">{amenity.name}</span>
                  </label>
                ))}
              </div>
            )}
            <p className="mt-4 text-xs text-gray-400">{selectedAmenities.length} amenities selected</p>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-semibold text-gray-900">5. Property photos</h2>
            <p className="mt-1 text-sm text-gray-500">Edit the image URLs below. The first photo becomes your cover image.</p>
            <div className="mt-6">
              <label htmlFor="images" className="mb-2 block text-sm font-medium text-gray-700">Image URLs (one URL per line)</label>
              <textarea id="images" rows={5} value={imageText} onChange={(e) => setImageText(e.target.value)} placeholder={"https://example.com/property-1.jpg\nhttps://example.com/property-2.jpg"} className="w-full resize-y rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100" />
              <p className="mt-2 text-xs text-gray-400">Use direct HTTP/HTTPS image links, one per line.</p>
            </div>

            <div className="mt-6">
              <label htmlFor="property-files" className="mb-2 block text-sm font-medium text-gray-700">
                Or choose photos from your device
              </label>
              <input
                id="property-files"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                multiple
                onChange={(event) => setSelectedFiles(Array.from(event.target.files ?? []))}
                className="block w-full rounded-xl border border-gray-300 bg-white p-3 text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-rose-50 file:px-4 file:py-2 file:font-semibold file:text-rose-600"
              />
              <p className="mt-2 text-xs text-gray-400">
                JPG, PNG, WebP or GIF • Maximum 20 MB each • Up to 10 photos per upload.
              </p>
              {selectedFiles.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFiles([]);
                    const input = document.getElementById("property-files") as HTMLInputElement | null;
                    if (input) input.value = "";
                  }}
                  className="mt-3 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                >
                  Remove selected photos
                </button>
              )}
              {filePreviews.length > 0 && (
                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {filePreviews.map((file, index) => (
                    <div key={`${file.name}-${index}`} className="overflow-hidden rounded-xl border border-gray-200">
                      <img src={file.url} alt={file.name} className="h-32 w-full object-cover" />
                      <p className="truncate px-2 py-2 text-xs text-gray-600">{file.name}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {imageUrls.length > 0 && (
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {imageUrls.map((url, index) => (
                  <div key={`${url}-${index}`} className="overflow-hidden rounded-xl border border-gray-200">
                    <Image src={resolveImageUrl(url)} alt={`Property preview ${index + 1}`} width={600} height={400} unoptimized className="h-48 w-full object-cover" />
                    <div className="flex items-center justify-between px-3 py-2 text-xs text-gray-500">
                      <span>Photo {index + 1}</span>
                      {index === 0 && <span className="font-semibold text-rose-500">Cover photo</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {error && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
          )}

          <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
            <Link href="/host" className="rounded-xl border border-gray-300 px-6 py-3 text-center text-sm font-semibold text-gray-700 transition hover:bg-gray-100">
              Cancel
            </Link>
            <button type="submit" disabled={submitting || amenitiesLoading} className="rounded-xl bg-rose-500 px-8 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-60">
              {submitting ? "Saving changes..." : "Save changes"}
            </button>
          </div>
        </form>
      </div>

      <Footer />
    </main>
  );
}
