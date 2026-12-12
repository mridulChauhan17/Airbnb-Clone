export const listingCategories = [
  "Amazing pools",
  "Beachfront",
  "Cabins",
  "Camping",
  "Countryside",
  "Design",
  "Historical homes",
  "Mountains",
] as const;

export type ListingCategory = (typeof listingCategories)[number];

export interface ApiListingImage {
  id: number;
  image_url: string;
  is_cover: boolean;
  display_order: number;
}

export interface ApiListingHost {
  id: number;
  full_name: string;
  avatar_url: string | null;
}

export interface ApiAmenity {
  id: number;
  name: string;
  icon: string | null;
}

export interface ApiListing {
  id: number;
  host_id: number;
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
  category: ListingCategory | null;
  latitude: number | null;
  longitude: number | null;
  is_active: boolean;
  images: ApiListingImage[];
  host: ApiListingHost | null;
  amenities: ApiAmenity[];
}

export interface ListingAvailability {
  check_in: string;
  check_out: string;
}

export interface BookingCreateData {
  listing_id: number;
  check_in: string;
  check_out: string;
  guests: number;
}

export interface ApiBookingGuest {
  id: number;
  full_name: string;
  avatar_url: string | null;
}
export interface ApiBooking {
  id: number;
  guest_id: number;
  guest: ApiBookingGuest;
  listing_id: number;
  check_in: string;
  check_out: string;
  guests: number;
  total_nights: number;
  subtotal: number;
  cleaning_fee: number;
  service_fee: number;
  total_price: number;
  status: string;
  created_at: string;
}
