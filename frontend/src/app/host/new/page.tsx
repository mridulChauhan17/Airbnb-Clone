"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/context/AuthProvider";
import {
  createListing,
  uploadListingImages,
  getAmenities,
  getStoredAccessToken,
} from "@/lib/api";
import { listingCategories, type ApiAmenity } from "@/types/listing-api";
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

export default function NewListingPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  const [amenities, setAmenities] = useState<ApiAmenity[]>([]);
  const [selectedAmenities, setSelectedAmenities] = useState<number[]>([]);
  const [amenitiesLoading, setAmenitiesLoading] = useState(true);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [country, setCountry] = useState("India");
  const [price, setPrice] = useState("2500");
  const [guests, setGuests] = useState("2");
  const [bedrooms, setBedrooms] = useState("1");
  const [beds, setBeds] = useState("1");
  const [bathrooms, setBathrooms] = useState("1");
  const [propertyType, setPropertyType] = useState("Apartment");
  const [category, setCategory] = useState("");
  const [imageText, setImageText] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [filePreviews, setFilePreviews] = useState<
    { name: string; url: string }[]
  >([]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const imageUrls = imageText
    .split(/\r?\n/)
    .map((url) => url.trim())
    .filter((url) => {
      try {
        const parsed = new URL(url);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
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

    return () => {
      previews.forEach((preview) => URL.revokeObjectURL(preview.url));
    };
  }, [selectedFiles]);

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (user.role !== "host") {
      router.replace("/");
      return;
    }

    let active = true;

    async function loadAmenities() {
      try {
        const result = await getAmenities();
        if (active) setAmenities(result);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load amenities."
          );
        }
      } finally {
        if (active) setAmenitiesLoading(false);
      }
    }

    void loadAmenities();

    return () => {
      active = false;
    };
  }, [user, loading, router]);

  function toggleAmenity(id: number) {
    setSelectedAmenities((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }


  function removeSelectedFile(index: number) {
    const updatedFiles = selectedFiles.filter(
      (_, fileIndex) => fileIndex !== index
    );

    setSelectedFiles(updatedFiles);

    if (fileInputRef.current) {
      const transfer = new DataTransfer();
      updatedFiles.forEach((file) => transfer.items.add(file));
      fileInputRef.current.files = transfer.files;
    }
  }
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess(false);

    const token = getStoredAccessToken();

    if (!token) {
      setError("Your session has expired. Please log in again.");
      return;
    }

    if (imageText.trim() && imageUrls.length === 0) {
      setError("Please enter at least one valid HTTP or HTTPS image URL, or clear the photo field.");
      return;
    }

    if (selectedFiles.length > 10) {
      setError("You can upload a maximum of 10 photos at once.");
      return;
    }

    const invalidFile = selectedFiles.find(
      (file) =>
        !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
        file.size > 5 * 1024 * 1024
    );

    if (invalidFile) {
      setError("Use JPG, PNG or WebP images, each no larger than 5 MB.");
      return;
    }

    setSubmitting(true);

    try {
      const createdListing = await createListing(token, {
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
        await uploadListingImages(token, createdListing.id, selectedFiles);
      }

      setSuccess(true);
      router.push("/host");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while publishing your property."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading || !user || (user.role !== "host")) {
    return (
      <main className="min-h-screen bg-white">
        <Navbar />
        <div className="mx-auto max-w-3xl px-6 py-24 text-center text-gray-500">
          Loading property form...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fafafa]">
      <Navbar />

      <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
        <Link
          href="/host"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-black"
        >
          <span aria-hidden="true">←</span> Back to host dashboard
        </Link>

        <div className="mb-9">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-rose-500">
            Host your property
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Add a new listing
          </h1>
          <p className="mt-3 text-gray-500">
            Share your space with guests and start welcoming visitors.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-semibold text-gray-900">
              1. Property details
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Tell guests what makes your property special.
            </p>

            <div className="mt-6 space-y-5">
              <div>
                <label htmlFor="title" className="mb-2 block text-sm font-medium text-gray-700">
                  Property title
                </label>
                <input
                  id="title"
                  required
                  minLength={5}
                  maxLength={200}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Example: Beautiful mountain-view apartment"
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
                />
              </div>

              <div>
                <label htmlFor="description" className="mb-2 block text-sm font-medium text-gray-700">
                  Description
                </label>
                <textarea
                  id="description"
                  required
                  minLength={20}
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your property, its atmosphere and what guests can expect..."
                  className="w-full resize-y rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
                />
                <p className="mt-1 text-xs text-gray-400">
                  Minimum 20 characters.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="location" className="mb-2 block text-sm font-medium text-gray-700">
                    City or location
                  </label>
                  <input
                    id="location"
                    required
                    minLength={2}
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Chandigarh"
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
                  />
                </div>

                <div>
                  <label htmlFor="country" className="mb-2 block text-sm font-medium text-gray-700">
                    Country
                  </label>
                  <input
                    id="country"
                    required
                    minLength={2}
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="propertyType" className="mb-2 block text-sm font-medium text-gray-700">
                  Property type
                </label>
                <select
                  id="propertyType"
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
                >
                  {propertyTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-5">
                <label htmlFor="category" className="mb-2 block text-sm font-medium text-gray-700">
                  Listing category
                </label>
                <select
                  id="category"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
                >
                  <option value="">Choose a category</option>
                  {listingCategories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-semibold text-gray-900">
              2. Guests and rooms
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Set the capacity and sleeping arrangements.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-4">
              {[
                { label: "Maximum guests", value: guests, setter: setGuests, min: 1, max: 100 },
                { label: "Bedrooms", value: bedrooms, setter: setBedrooms, min: 0, max: 100 },
                { label: "Beds", value: beds, setter: setBeds, min: 0, max: 100 },
                { label: "Bathrooms", value: bathrooms, setter: setBathrooms, min: 0.5, max: 100, step: 0.5 },
              ].map((field) => (
                <div key={field.label}>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    {field.label}
                  </label>
                  <input
                    type="number"
                    required
                    min={field.min}
                    max={field.max}
                    step={field.step ?? 1}
                    value={field.value}
                    onChange={(e) => field.setter(e.target.value)}
                    className="w-full rounded-xl border border-gray-300 px-3 py-3 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
                  />
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-semibold text-gray-900">
              3. Pricing
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Choose your nightly price.
            </p>

            <div className="mt-6 max-w-sm">
              <label htmlFor="price" className="mb-2 block text-sm font-medium text-gray-700">
                Price per night (INR)
              </label>
              <div className="flex overflow-hidden rounded-xl border border-gray-300 focus-within:border-rose-500 focus-within:ring-2 focus-within:ring-rose-100">
                <span className="flex items-center border-r border-gray-200 bg-gray-50 px-4 text-gray-600">
                  ₹
                </span>
                <input
                  id="price"
                  type="number"
                  required
                  min="1"
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full px-4 py-3 outline-none"
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-semibold text-gray-900">
              4. Amenities
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Select everything available to your guests.
            </p>

            {amenitiesLoading ? (
              <p className="mt-6 text-sm text-gray-500">
                Loading amenities...
              </p>
            ) : amenities.length === 0 ? (
              <p className="mt-6 text-sm text-amber-700">
                No amenities are available. Please check the backend API.
              </p>
            ) : (
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {amenities.map((amenity) => (
                  <label
                    key={amenity.id}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                      selectedAmenities.includes(amenity.id)
                        ? "border-rose-400 bg-rose-50"
                        : "border-gray-200 hover:border-gray-400"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedAmenities.includes(amenity.id)}
                      onChange={() => toggleAmenity(amenity.id)}
                      className="h-4 w-4 accent-rose-500"
                    />
                    <span className="text-sm font-medium text-gray-700">
                      {amenity.name}
                    </span>
                  </label>
                ))}
              </div>
            )}

            <p className="mt-4 text-xs text-gray-400">
              {selectedAmenities.length} amenities selected
            </p>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-semibold text-gray-900">
              5. Property photos
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Add publicly accessible image URLs. The first photo becomes your cover image.
            </p>

            <div className="mt-6">
              <label htmlFor="images" className="mb-2 block text-sm font-medium text-gray-700">
                Image URLs (one URL per line)
              </label>
              <textarea
                id="images"
                rows={5}
                value={imageText}
                onChange={(e) => setImageText(e.target.value)}
                placeholder={"https://example.com/property-1.jpg\nhttps://example.com/property-2.jpg"}
                className="w-full resize-y rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
              />
              <p className="mt-2 text-xs text-gray-400">
                Only valid HTTP and HTTPS URLs are included. Use direct image links.
              </p>
            </div>

            <div className="mt-6">
              <label htmlFor="localImages" className="mb-2 block text-sm font-medium text-gray-700">
                Or upload photos from your computer
              </label>
              <input
                ref={fileInputRef}
                id="localImages"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={(event) =>
                  setSelectedFiles(Array.from(event.target.files ?? []))
                }
                className="block w-full rounded-xl border border-gray-300 p-3 text-sm text-gray-700 file:mr-4 file:rounded-lg file:border-0 file:bg-rose-50 file:px-4 file:py-2 file:font-semibold file:text-rose-600 hover:file:bg-rose-100"
              />
              <p className="mt-2 text-xs text-gray-400">
                Select up to 10 JPG, PNG or WebP images. Maximum 5 MB per image.
              </p>
            </div>

            {filePreviews.length > 0 && (
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {filePreviews.map((preview, index) => (
                  <div
                    key={`${preview.name}-${index}`}
                    className="relative overflow-hidden rounded-xl border border-gray-200"
                  >
                    <Image
                      src={preview.url}
                      alt={`Uploaded photo preview ${index + 1}`}
                      width={600}
                      height={400}
                      unoptimized
                      className="h-48 w-full object-cover"
                    />

                    <button
                      type="button"
                      onClick={() => removeSelectedFile(index)}
                      aria-label={`Remove ${preview.name}`}
                      title="Remove photo"
                      className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-gray-800 shadow-md transition hover:scale-105 hover:bg-rose-500 hover:text-white"
                    >
                      <X size={20} />
                    </button>

                    <p className="truncate px-3 py-2 text-xs text-gray-500">
                      {preview.name}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {imageUrls.length > 0 && (
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {imageUrls.map((url, index) => (
                  <div key={`${url}-${index}`} className="overflow-hidden rounded-xl border border-gray-200">
                    <Image
                      src={resolveImageUrl(url)}
                      alt={`Property preview ${index + 1}`}
                      width={600}
                      height={400}
                      unoptimized
                      className="h-48 w-full object-cover"
                    />
                    <div className="flex items-center justify-between px-3 py-2 text-xs text-gray-500">
                      <span>Photo {index + 1}</span>
                      {index === 0 && (
                        <span className="font-semibold text-rose-500">
                          Cover photo
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {error && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
              Your property was published successfully!
            </div>
          )}

          <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
            <Link
              href="/host"
              className="rounded-xl border border-gray-300 px-6 py-3 text-center text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={submitting || amenitiesLoading}
              className="rounded-xl bg-rose-500 px-8 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Publishing..." : "Publish listing"}
            </button>
          </div>
        </form>
      </div>

      <Footer />
    </main>
  );
}
