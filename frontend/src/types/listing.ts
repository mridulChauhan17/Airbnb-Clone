export interface Listing {
  id: number;
  title: string;
  location: string;
  country: string;
  pricePerNight: number;
  rating: number | null;
  category: string;
  imageUrl: string;
  isGuestFavorite: boolean;
  hostName: string;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  maxGuests?: number;
}

