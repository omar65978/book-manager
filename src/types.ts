export const GENRES = ["tech", "sci-fi", "self-help", "fiction", "history", "biography"] as const;

export type Genre = (typeof GENRES)[number];

export interface Book {
  id: number;
  title: string;
  author: string;
  year: number;
  genre: Genre;
  read: boolean;
  cover?: string;
  tags?: string[];
}

export type NewBook = Omit<Book, "id">;
