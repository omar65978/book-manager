import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";

interface FavoritesContextValue {
  favorites: number[];
  isFavorite: (id: number) => boolean;
  toggleFavorite: (id: number) => void;
}

const FavoritesContext = createContext<FavoritesContextValue | undefined>(undefined);
const emptyFavorites: number[] = [];
const isFavorites = (value: unknown): value is number[] =>
  Array.isArray(value) &&
  value.every((id) => typeof id === "number" && Number.isSafeInteger(id) && id > 0);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useLocalStorage<number[]>(
    "shelf:favorites",
    emptyFavorites,
    isFavorites,
  );

  const value = useMemo<FavoritesContextValue>(
    () => ({
      favorites,
      isFavorite: (id: number) => favorites.includes(id),
      toggleFavorite: (id: number) =>
        setFavorites((prev) =>
          prev.includes(id) ? prev.filter((fav) => fav !== id) : [...prev, id],
        ),
    }),
    [favorites, setFavorites],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites(): FavoritesContextValue {
  const ctx = useContext(FavoritesContext);
  if (!ctx) {
    throw new Error("useFavorites must be used within a FavoritesProvider");
  }
  return ctx;
}
