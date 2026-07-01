import { GENRES, type Genre } from "@/types";

export type GenreFilter = Genre | "all";
export type SortOrder = "title" | "year-desc" | "year-asc";

export interface FilterState {
  genre: GenreFilter;
  sort: SortOrder;
}

export type FilterAction =
  | { type: "setGenre"; genre: GenreFilter }
  | { type: "setSort"; sort: SortOrder }
  | { type: "reset" };

export const initialFilterState: FilterState = {
  genre: "all",
  sort: "title",
};

export function filterReducer(state: FilterState, action: FilterAction): FilterState {
  switch (action.type) {
    case "setGenre":
      return { ...state, genre: action.genre };
    case "setSort":
      return { ...state, sort: action.sort };
    case "reset":
      return initialFilterState;
    default:
      return state;
  }
}

export const genreOptions: GenreFilter[] = ["all", ...GENRES];
