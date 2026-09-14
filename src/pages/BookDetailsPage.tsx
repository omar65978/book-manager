import type { SyntheticEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { Card } from "@/components/Card";
import { useBookQuery, useToggleRead } from "@/hooks/useBooks";
import { useFavorites } from "@/context/FavoritesContext";
import { ArrowLeftIcon, CheckIcon, HeartIcon } from "@/components/icons";
import { FALLBACK_COVER } from "@/lib/fallbackCover";

export default function BookDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { data: book, isLoading, isError, error } = useBookQuery(id);
  const { isFavorite, toggleFavorite } = useFavorites();
  const toggleRead = useToggleRead();

  if (isLoading) {
    return (
      <div className="state" role="status" aria-live="polite">
        <div className="spinner" aria-hidden="true" />
        Loading book...
      </div>
    );
  }

  if (isError || !book) {
    return (
      <div className="error-box" role="alert">
        <h3>Book not found</h3>
        <p className="hint">{error instanceof Error ? error.message : "This book may have been removed."}</p>
        <Link to="/" className="btn btn-ghost btn-sm">
          Back to library
        </Link>
      </div>
    );
  }

  const favorite = isFavorite(book.id);
  const handleImageError = (event: SyntheticEvent<HTMLImageElement>) => {
    event.currentTarget.onerror = null;
    event.currentTarget.src = FALLBACK_COVER;
  };

  return (
    <div>
      <Link to="/" className="back-link">
        <ArrowLeftIcon width={16} height={16} /> Back to library
      </Link>

      <Card>
        <div className="details">
          <img
            className="details-cover"
            src={book.cover || FALLBACK_COVER}
            alt={`Cover of ${book.title}`}
            decoding="async"
            onError={handleImageError}
          />
          <div>
            <h1>{book.title}</h1>
            <p className="book-author">by {book.author}</p>

            <div className="meta-list">
              <span className="badge">{book.genre}</span>
              <span className="badge">{book.year}</span>
              {book.read ? (
                <span className="badge badge-read">
                  <CheckIcon width={12} height={12} /> Read
                </span>
              ) : (
                <span className="badge badge-accent">Unread</span>
              )}
            </div>

            {book.tags && book.tags.length > 0 && (
              <div className="tag-row details-tags">
                {book.tags.map((tag) => (
                  <span key={tag} className="badge">
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            <div className="tag-row">
              <button
                type="button"
                className="btn btn-primary"
                disabled={toggleRead.isPending}
                onClick={() => toggleRead.mutate({ id: book.id, read: !book.read })}
              >
                {book.read ? "Mark as unread" : "Mark as read"}
              </button>
              <button
                type="button"
                className={`btn btn-ghost ${favorite ? "active" : ""}`}
                aria-pressed={favorite}
                onClick={() => toggleFavorite(book.id)}
              >
                <HeartIcon filled={favorite} width={18} height={18} />
                {favorite ? "Favorited" : "Add to favorites"}
              </button>
            </div>
            {toggleRead.isError && (
              <p className="card-error" role="alert">
                Couldn&apos;t update the reading status. Please try again.
              </p>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
