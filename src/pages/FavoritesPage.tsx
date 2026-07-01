import { Link } from "react-router-dom";
import { BookCard } from "@/components/BookCard";
import { useBooksQuery } from "@/hooks/useBooks";
import { useFavorites } from "@/context/FavoritesContext";

export default function FavoritesPage() {
  const { data: books, isLoading, isError } = useBooksQuery();
  const { favorites } = useFavorites();

  const favoriteBooks = (books ?? []).filter((book) => favorites.includes(book.id));

  return (
    <div>
      <div className="page-head">
        <h1>Favorites</h1>
        <p>The books you&apos;ve starred for quick access.</p>
      </div>

      {isLoading && (
        <div className="state">
          <div className="spinner" aria-hidden="true" />
          Loading...
        </div>
      )}

      {isError && (
        <div className="error-box">
          <h3>Couldn&apos;t load favorites</h3>
        </div>
      )}

      {!isLoading && !isError && favoriteBooks.length === 0 && (
        <div className="empty">
          <h3>No favorites yet</h3>
          <p>
            Browse the{" "}
            <Link to="/" style={{ color: "var(--primary)", fontWeight: 600 }}>
              library
            </Link>{" "}
            and tap the heart on any book.
          </p>
        </div>
      )}

      {!isLoading && !isError && favoriteBooks.length > 0 && (
        <div className="grid">
          {favoriteBooks.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}
    </div>
  );
}
