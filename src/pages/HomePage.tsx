import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { BookCard } from "@/components/BookCard";
import { Tabs } from "@/components/Tabs";
import { useBooksQuery } from "@/hooks/useBooks";
import { useDebounce } from "@/hooks/useDebounce";
import { useFavorites } from "@/context/FavoritesContext";
import {
  filterReducer,
  genreOptions,
  initialFilterState,
  type GenreFilter,
  type SortOrder,
} from "@/hooks/filterReducer";
import type { Book } from "@/types";

type Scope = "all" | "favorites" | "read";

function isScope(value: string): value is Scope {
  return value === "all" || value === "favorites" || value === "read";
}

export default function HomePage() {
  const { data: books, isLoading, isError, error, refetch } = useBooksQuery();
  const { favorites } = useFavorites();

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 350);
  const [scope, setScope] = useState<Scope>("all");
  const [filters, dispatch] = useReducer(filterReducer, initialFilterState);

  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    searchRef.current?.focus();
  }, []);

  const visibleBooks = useMemo(() => {
    if (!books) return [] as Book[];
    const query = debouncedSearch.trim().toLowerCase();

    const result = books
      .filter((book) => {
        if (scope === "favorites" && !favorites.includes(book.id)) return false;
        if (scope === "read" && !book.read) return false;
        if (filters.genre !== "all" && book.genre !== filters.genre) return false;
        if (!query) return true;
        return (
          book.title.toLowerCase().includes(query) ||
          book.author.toLowerCase().includes(query)
        );
      })
      .slice();

    result.sort((a, b) => {
      if (filters.sort === "year-desc") return b.year - a.year;
      if (filters.sort === "year-asc") return a.year - b.year;
      return a.title.localeCompare(b.title);
    });

    return result;
  }, [books, debouncedSearch, scope, filters, favorites]);

  const resetView = () => {
    setSearch("");
    setScope("all");
    dispatch({ type: "reset" });
  };

  const handleScopeChange = (value: string) => {
    if (isScope(value)) setScope(value);
  };

  return (
    <div>
      <div className="page-head">
        <h1>Your Library</h1>
        <p>Browse, search, and keep track of everything on your shelf.</p>
      </div>

      <Tabs value={scope} onChange={handleScopeChange}>
        <Tabs.List label="Library scope">
          <Tabs.Tab value="all">All</Tabs.Tab>
          <Tabs.Tab value="favorites">Favorites</Tabs.Tab>
          <Tabs.Tab value="read">Read</Tabs.Tab>
        </Tabs.List>
      </Tabs>

      <div className="toolbar">
        <input
          ref={searchRef}
          type="search"
          className="input search"
          placeholder="Search by title or author..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          aria-label="Search books"
        />
        <select
          className="select toolbar-select"
          value={filters.genre}
          onChange={(event) =>
            dispatch({ type: "setGenre", genre: event.target.value as GenreFilter })
          }
          aria-label="Filter by genre"
        >
          {genreOptions.map((genre) => (
            <option key={genre} value={genre}>
              {genre === "all" ? "All genres" : genre}
            </option>
          ))}
        </select>
        <select
          className="select toolbar-select"
          value={filters.sort}
          onChange={(event) =>
            dispatch({ type: "setSort", sort: event.target.value as SortOrder })
          }
          aria-label="Sort books"
        >
          <option value="title">Title (A–Z)</option>
          <option value="year-desc">Newest first</option>
          <option value="year-asc">Oldest first</option>
        </select>
        <button type="button" className="btn btn-ghost" onClick={resetView}>
          Reset
        </button>
      </div>

      {isLoading && (
        <div className="state" role="status" aria-live="polite">
          <div className="spinner" aria-hidden="true" />
          Loading your books...
        </div>
      )}

      {isError && (
        <div className="error-box" role="alert">
          <h3>Couldn&apos;t load books</h3>
          <p className="hint">{error instanceof Error ? error.message : "Please try again."}</p>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => refetch()}>
            Retry
          </button>
        </div>
      )}

      {!isLoading && !isError && visibleBooks.length === 0 && (
        <div className="empty">
          <h3>{books?.length ? "No books match your filters" : "No books yet"}</h3>
          <p>
            {books?.length ? (
              <>
                Try changing your search or filters. <button type="button" className="text-button" onClick={resetView}>Clear filters</button>
              </>
            ) : (
              <>
                Add a book to get started. {" "}
                <Link to="/add" className="text-link">
                  Add a book
                </Link>
              </>
            )}
          </p>
        </div>
      )}

      {!isLoading && !isError && visibleBooks.length > 0 && (
        <div className="grid">
          {visibleBooks.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}
    </div>
  );
}
