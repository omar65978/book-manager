import { Link } from "react-router-dom";
import type { Book } from "@/types";
import { Card } from "@/components/Card";
import { useFavorites } from "@/context/FavoritesContext";
import { useToggleRead } from "@/hooks/useBooks";
import { CheckIcon, HeartIcon } from "@/components/icons";

const FALLBACK_COVER =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400"><rect width="100%" height="100%" fill="#e2e6eb"/><text x="50%" y="50%" font-family="sans-serif" font-size="20" fill="#8b949e" text-anchor="middle" dominant-baseline="middle">No cover</text></svg>`,
  );

interface BookCardProps {
  book: Book;
}

export function BookCard({ book }: BookCardProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const toggleRead = useToggleRead();
  const favorite = isFavorite(book.id);

  return (
    <Card padded={false} className="book-card">
      <Link to={`/books/${book.id}`} aria-label={`View details for ${book.title}`}>
        <img
          className="book-cover"
          src={book.cover || FALLBACK_COVER}
          alt={`Cover of ${book.title}`}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.src = FALLBACK_COVER;
          }}
        />
      </Link>
      <div className="book-body">
        <Link to={`/books/${book.id}`} className="book-title">
          {book.title}
        </Link>
        <span className="book-author">{book.author}</span>
        <div className="book-meta">
          <span className="badge">{book.genre}</span>
          {book.read ? (
            <span className="badge badge-read">
              <CheckIcon width={12} height={12} /> Read
            </span>
          ) : (
            <span className="badge badge-accent">Unread</span>
          )}
        </div>
      </div>
      <div className="card-actions">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          style={{ flex: 1 }}
          disabled={toggleRead.isPending}
          onClick={() => toggleRead.mutate({ id: book.id, read: !book.read })}
        >
          {book.read ? "Mark unread" : "Mark read"}
        </button>
        <button
          type="button"
          className={`fav-btn ${favorite ? "active" : ""}`}
          aria-pressed={favorite}
          aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
          onClick={() => toggleFavorite(book.id)}
        >
          <HeartIcon filled={favorite} />
        </button>
      </div>
    </Card>
  );
}
