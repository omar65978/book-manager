import { Link } from "react-router-dom";
import { BookCard } from "@/components/BookCard";
import { useBooksQuery } from "@/hooks/useBooks";
import { useFavorites } from "@/context/FavoritesContext";

export default function FavoritesPage() {
  const { data: books, isLoading, isError, error, refetch } = useBooksQuery();
  const { favorites } = useFavorites();

  const favoriteBooks = (books ?? []).filter((book) => favorites.includes(book.id));

  return (
    <div>
      <div className="page-head">
        <h1>Favorites</h1>
        <p>The books you&apos;ve starred for quick access.</p>
      </div>

      {isLoading && (
        <div className="state" role="status" aria-live="polite">
          <div className="spinner" aria-hidden="true" />
          Loading favorites...
        </div>
      )}

      {isError && (
        <div className="error-box" role="alert">
          <h3>Couldn&apos;t load favorites</h3>
          <p className="hint">{error instanceof Error ? error.message : "Please try again."}</p>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => refetch()}>
            Retry
          </button>
        </div>
      )}

      {!isLoading && !isError && favoriteBooks.length === 0 && (
        <div className="empty">
          <h3>No favorites yet</h3>
          <p>
            Browse the{" "}
            <Link to="/" className="text-link">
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
