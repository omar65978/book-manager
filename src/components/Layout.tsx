import { NavLink, Outlet } from "react-router-dom";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BookIcon } from "@/components/icons";
import { useAuth } from "@/context/AuthContext";

const navClass = ({ isActive }: { isActive: boolean }) =>
  isActive ? "nav-link active" : "nav-link";

export function Layout() {
  const { isLoggedIn, login, logout } = useAuth();

  return (
    <div className="app-shell">
      <header className="header">
        <div className="header-inner">
          <NavLink to="/" className="brand">
            <span className="brand-mark">
              <BookIcon width={16} height={16} />
            </span>
            Shelf
          </NavLink>
          <nav className="nav" aria-label="Primary">
            <NavLink to="/" className={navClass} end>
              Library
            </NavLink>
            <NavLink to="/add" className={navClass}>
              Add Book
            </NavLink>
            <NavLink to="/favorites" className={navClass}>
              Favorites
            </NavLink>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={isLoggedIn ? logout : login}
            >
              {isLoggedIn ? "Sign out" : "Sign in"}
            </button>
            <ThemeToggle />
          </nav>
        </div>
      </header>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
