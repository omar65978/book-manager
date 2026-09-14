import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import HomePage from "@/pages/HomePage";
import AddBookPage from "@/pages/AddBookPage";
import FavoritesPage from "@/pages/FavoritesPage";
import NotFoundPage from "@/pages/NotFoundPage";

const BookDetailsPage = lazy(() => import("@/pages/BookDetailsPage"));

function RouteFallback() {
  return (
    <div className="state" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      Loading...
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route
          path="books/:id"
          element={
            <ErrorBoundary>
              <Suspense fallback={<RouteFallback />}>
                <BookDetailsPage />
              </Suspense>
            </ErrorBoundary>
          }
        />
        <Route path="add" element={<AddBookPage />} />
        <Route
          path="favorites"
          element={
            <ProtectedRoute>
              <FavoritesPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
