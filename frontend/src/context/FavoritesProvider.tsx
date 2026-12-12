"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import { useAuth } from "@/context/AuthProvider";
import {
  addFavorite,
  deleteFavorite,
  getMyFavorites,
  getStoredAccessToken,
} from "@/lib/api";

interface FavoritesContextType {
  favoriteIds: number[];
  isFavorite: (id: number) => boolean;
  toggleFavorite: (id: number) => void;
  removeFavorite: (id: number) => void;
  loading: boolean;
  error: string | null;
}

const STORAGE_KEY = "staybnb:favorites:v1";

const FavoritesContext = createContext<FavoritesContextType | undefined>(
  undefined
);

export function FavoritesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading: authLoading } = useAuth();

  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [guestIds, setGuestIds] = useState<number[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [accountLoading, setAccountLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pendingIds = useRef(new Set<number>());

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed: unknown = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          const validIds = parsed.filter(
            (id): id is number =>
              typeof id === "number" && Number.isInteger(id)
          );

          // Intentional: restore browser-persisted guest favorites after hydration.
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setGuestIds(validIds);
        }
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (hydrated) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(guestIds));
    }
  }, [guestIds, hydrated]);

  useEffect(() => {
    if (!hydrated || authLoading) return;

    let active = true;

    async function synchronizeFavorites() {
      if (!user) {
        setAccountLoading(false);
        setError(null);
        setFavoriteIds(guestIds);
        return;
      }

      setAccountLoading(true);
      setError(null);

      try {
        const token = getStoredAccessToken();

        if (!token) {
          throw new Error("Your session token is missing. Please log in again.");
        }

        const favorites = await getMyFavorites(token);

        if (active) {
          setFavoriteIds(favorites.map((favorite) => favorite.listing_id));
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load your saved favorites."
          );
        }
      } finally {
        if (active) {
          setAccountLoading(false);
        }
      }
    }

    void synchronizeFavorites();

    return () => {
      active = false;
    };
  }, [user, authLoading, hydrated, guestIds]);

  const isFavorite = useCallback(
    (id: number) => favoriteIds.includes(id),
    [favoriteIds]
  );

  const changeFavorite = useCallback(
    async (id: number, shouldFavorite: boolean) => {
      if (!hydrated || authLoading || accountLoading) return;
      if (pendingIds.current.has(id)) return;
      if (favoriteIds.includes(id) === shouldFavorite) return;

      pendingIds.current.add(id);
      setError(null);

      try {
        if (user) {
          const token = getStoredAccessToken();

          if (!token) {
            throw new Error("Your session token is missing. Please log in again.");
          }

          if (shouldFavorite) {
            await addFavorite(token, id);
          } else {
            await deleteFavorite(token, id);
          }

          setFavoriteIds((current) =>
            shouldFavorite
              ? current.includes(id) ? current : [...current, id]
              : current.filter((favoriteId) => favoriteId !== id)
          );
        } else {
          setGuestIds((current) =>
            shouldFavorite
              ? current.includes(id) ? current : [...current, id]
              : current.filter((favoriteId) => favoriteId !== id)
          );

          setFavoriteIds((current) =>
            shouldFavorite
              ? current.includes(id) ? current : [...current, id]
              : current.filter((favoriteId) => favoriteId !== id)
          );
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to update your favorites."
        );
        console.error("Favorite update failed:", err);
      } finally {
        pendingIds.current.delete(id);
      }
    },
    [hydrated, authLoading, accountLoading, favoriteIds, user]
  );

  const toggleFavorite = useCallback(
    (id: number) => {
      void changeFavorite(id, !favoriteIds.includes(id));
    },
    [changeFavorite, favoriteIds]
  );

  const removeFavorite = useCallback(
    (id: number) => {
      void changeFavorite(id, false);
    },
    [changeFavorite]
  );

  return (
    <FavoritesContext.Provider
      value={{
        favoriteIds,
        isFavorite,
        toggleFavorite,
        removeFavorite,
        loading: !hydrated || authLoading || accountLoading,
        error,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);

  if (!context) {
    throw new Error("useFavorites must be used inside FavoritesProvider");
  }

  return context;
}

