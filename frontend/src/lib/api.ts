import type {
  AuthResponse,
  RegisterData,
  User,
} from "@/types/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

function getApiUrl() {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  return API_URL.replace(/\/+$/, "");
}

async function handleResponse<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      data?.detail || `Request failed with status ${response.status}`;

    throw new Error(
      typeof message === "string" ? message : JSON.stringify(message)
    );
  }

  return data as T;
}

export async function registerUser(
  userData: RegisterData
): Promise<AuthResponse> {
  const response = await fetch(`${getApiUrl()}/api/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  return handleResponse<AuthResponse>(response);
}

export async function loginUser(
  email: string,
  password: string
): Promise<AuthResponse> {
  const formData = new URLSearchParams();
  formData.set("username", email);
  formData.set("password", password);

  const response = await fetch(`${getApiUrl()}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: formData.toString(),
  });

  return handleResponse<AuthResponse>(response);
}

export async function getCurrentUser(token: string): Promise<User> {
  const response = await fetch(`${getApiUrl()}/api/auth/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  return handleResponse<User>(response);
}

export async function upgradeToHost(token: string): Promise<AuthResponse> {
  const response = await fetch(`${getApiUrl()}/api/auth/become-host`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  return handleResponse<AuthResponse>(response);
}

export interface FavoriteResponse {
  id: number;
  user_id: number;
  listing_id: number;
  created_at: string;
}

const TOKEN_KEY = "staybnb:access-token";

export function getStoredAccessToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export async function getMyFavorites(
  token: string
): Promise<FavoriteResponse[]> {
  const response = await fetch(`${getApiUrl()}/api/favorites`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  return handleResponse<FavoriteResponse[]>(response);
}

export async function addFavorite(
  token: string,
  listingId: number
): Promise<FavoriteResponse> {
  const response = await fetch(
    `${getApiUrl()}/api/favorites/${listingId}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return handleResponse<FavoriteResponse>(response);
}

export async function deleteFavorite(
  token: string,
  listingId: number
): Promise<void> {
  const response = await fetch(
    `${getApiUrl()}/api/favorites/${listingId}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  await handleResponse<{ message: string }>(response);
}
import type {
  ApiListing,
  ApiAmenity,
  ListingAvailability,
  BookingCreateData,
  ApiBooking,
} from "@/types/listing-api";

export async function getAmenities(): Promise<ApiAmenity[]> {
  const response = await fetch(`${getApiUrl()}/api/listings/amenities`, {
    cache: "no-store",
  });

  return handleResponse<ApiAmenity[]>(response);
}

export async function getListing(listingId: number): Promise<ApiListing> {
  const response = await fetch(
    `${getApiUrl()}/api/listings/${listingId}`,
    { cache: "no-store" }
  );

  return handleResponse<ApiListing>(response);
}

export async function getListingAvailability(
  listingId: number
): Promise<ListingAvailability[]> {
  const response = await fetch(
    `${getApiUrl()}/api/bookings/availability/${listingId}`,
    { cache: "no-store" }
  );

  return handleResponse<ListingAvailability[]>(response);
}

export async function createBooking(
  token: string,
  bookingData: BookingCreateData
): Promise<ApiBooking> {
  const response = await fetch(`${getApiUrl()}/api/bookings`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(bookingData),
  });

  return handleResponse<ApiBooking>(response);
}

export async function getMyBookings(token: string): Promise<ApiBooking[]> {
  const response = await fetch(`${getApiUrl()}/api/bookings/mine`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  return handleResponse<ApiBooking[]>(response);
}

export async function cancelBooking(
  token: string,
  bookingId: number
): Promise<ApiBooking> {
  const response = await fetch(
    `${getApiUrl()}/api/bookings/${bookingId}/cancel`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return handleResponse<ApiBooking>(response);
}
export interface ListingCreateData {
  title: string;
  description: string;
  location: string;
  country: string;
  price_per_night: number;
  max_guests: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  property_type: string;
  category: import('@/types/listing-api').ListingCategory;
  latitude?: number | null;
  longitude?: number | null;
  amenities: number[];
  image_urls: string[];
}

export type ListingUpdateData = Partial<ListingCreateData>;

export async function getAllListingsForAdmin(token: string): Promise<ApiListing[]> {
  const response = await fetch(`${getApiUrl()}/api/listings/admin/all`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  return handleResponse<ApiListing[]>(response);
}
export async function getMyListings(token: string): Promise<ApiListing[]> {
  const response = await fetch(`${getApiUrl()}/api/listings/mine`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  return handleResponse<ApiListing[]>(response);
}

export async function createListing(
  token: string,
  listingData: ListingCreateData
): Promise<ApiListing> {
  const response = await fetch(`${getApiUrl()}/api/listings`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(listingData),
  });

  return handleResponse<ApiListing>(response);
}

export async function uploadListingImages(
  token: string,
  listingId: number,
  files: File[]
): Promise<ApiListing> {
  const formData = new FormData();

  files.forEach((file) => {
    formData.append("files", file);
  });

  const response = await fetch(
    `${getApiUrl()}/api/listings/${listingId}/images`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    }
  );

  return handleResponse<ApiListing>(response);
}

export async function updateListing(
  token: string,
  listingId: number,
  listingData: ListingUpdateData
): Promise<ApiListing> {
  const response = await fetch(`${getApiUrl()}/api/listings/${listingId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(listingData),
  });

  return handleResponse<ApiListing>(response);
}

export async function deactivateListing(
  token: string,
  listingId: number
): Promise<{ message: string }> {
  const response = await fetch(`${getApiUrl()}/api/listings/${listingId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });

  return handleResponse<{ message: string }>(response);
}

export async function reactivateListing(
  token: string,
  listingId: number
): Promise<ApiListing> {
  const response = await fetch(`${getApiUrl()}/api/listings/${listingId}/reactivate`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${token}` },
  });

  return handleResponse<ApiListing>(response);
}
export async function getHostReservations(
  token: string
): Promise<ApiBooking[]> {
  const response = await fetch(
    `${getApiUrl()}/api/bookings/host/reservations`,
    {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }
  );

  return handleResponse<ApiBooking[]>(response);
}

export async function confirmBooking(
  token: string,
  bookingId: number
): Promise<ApiBooking> {
  const response = await fetch(
    `${getApiUrl()}/api/bookings/${bookingId}/confirm`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    }
  );

  return handleResponse<ApiBooking>(response);
}

export async function rejectBooking(
  token: string,
  bookingId: number
): Promise<ApiBooking> {
  const response = await fetch(
    `${getApiUrl()}/api/bookings/${bookingId}/reject`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    }
  );

  return handleResponse<ApiBooking>(response);
}
export interface ListingSearchFilters {
  location?: string;
  guests?: number;
  checkIn?: string;
  checkOut?: string;
  propertyType?: string;
  amenityIds?: number[];
  minPrice?: number;
  maxPrice?: number;
}

export async function getListings(
  filters: ListingSearchFilters = {}
): Promise<ApiListing[]> {
  const params = new URLSearchParams({ limit: "100" });
  if (filters.location) params.set("location", filters.location);
  if (filters.guests) params.set("guests", String(filters.guests));
  if (filters.checkIn) params.set("check_in", filters.checkIn);
  if (filters.checkOut) params.set("check_out", filters.checkOut);
  if (filters.propertyType) params.set("property_type", filters.propertyType);
  if (filters.minPrice !== undefined) params.set("min_price", String(filters.minPrice));
  if (filters.maxPrice !== undefined) params.set("max_price", String(filters.maxPrice));
  filters.amenityIds?.forEach((id) => params.append("amenity_ids", String(id)));

  const response = await fetch(`${getApiUrl()}/api/listings?${params.toString()}`, {
    cache: "no-store",
  });

  return handleResponse<ApiListing[]>(response);
}


export interface ApiReview {
  id: number;
  guest_id: number;
  listing_id: number;
  booking_id: number;
  rating: number;
  comment: string;
  created_at: string;
}

export async function getListingReviews(listingId: number): Promise<ApiReview[]> {
  const response = await fetch(`${getApiUrl()}/api/reviews/listing/${listingId}`, {
    cache: "no-store",
  });
  return handleResponse<ApiReview[]>(response);
}
