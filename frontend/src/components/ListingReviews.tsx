"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { getListingReviews, type ApiReview } from "@/lib/api";

export default function ListingReviews({ listingId }: { listingId: number }) {
  const [reviews, setReviews] = useState<ApiReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getListingReviews(listingId)
      .then((data) => { if (active) setReviews(data); })
      .catch(() => { if (active) setError("Reviews are temporarily unavailable."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [listingId]);

  const average = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : 0;

  return (
    <section className="border-t border-gray-200 py-7">
      <div className="flex items-center gap-2">
        <Star size={19} className="fill-current" />
        <h2 className="text-lg font-semibold">
          {reviews.length ? `${average.toFixed(1)} · ${reviews.length} reviews` : "Guest reviews"}
        </h2>
      </div>
      {loading ? <p className="mt-4 text-sm text-gray-500">Loading reviews…</p> :
        error ? <p role="status" className="mt-4 text-sm text-gray-500">{error}</p> :
        reviews.length === 0 ? <p className="mt-4 text-sm text-gray-500">No reviews yet. Be the first guest to share your experience after a completed stay.</p> :
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {reviews.map((review) => (
            <article key={review.id} className="rounded-xl border border-gray-100 p-4">
              <div className="flex items-center gap-1 text-sm font-semibold">
                <Star size={14} className="fill-current" /> {review.rating}/5
              </div>
              <p className="mt-2 whitespace-pre-line text-sm leading-6 text-gray-700">{review.comment}</p>
              <p className="mt-3 text-xs text-gray-400">
                {new Date(review.created_at).toLocaleDateString()}
              </p>
            </article>
          ))}
        </div>}
    </section>
  );
}
