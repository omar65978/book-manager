import { http } from "@/lib/http";
import { bookResponseSchema } from "@/lib/bookSchema";
import type { Book, NewBook } from "@/types";

function parseBook(data: unknown): Book {
  const result = bookResponseSchema.safeParse(data);
  if (!result.success) {
    throw new Error("The server returned invalid book data.");
  }
  return {
    ...result.data,
    cover: result.data.cover || undefined,
    tags: result.data.tags ?? [],
  };
}

function parseBooks(data: unknown): Book[] {
  if (!Array.isArray(data)) {
    throw new Error("The server returned invalid book data.");
  }
  return data.map(parseBook);
}

export async function fetchBooks(signal?: AbortSignal): Promise<Book[]> {
  const { data } = await http.get<unknown>("/books", { signal });
  return parseBooks(data);
}

export async function fetchBook(id: string | number, signal?: AbortSignal): Promise<Book> {
  const { data } = await http.get<unknown>(`/books/${encodeURIComponent(String(id))}`, { signal });
  return parseBook(data);
}

export async function createBook(book: NewBook): Promise<Book> {
  const { data } = await http.post<unknown>("/books", book);
  return parseBook(data);
}

export async function updateBook(id: number, patch: Partial<Book>): Promise<Book> {
  const { data } = await http.patch<unknown>(`/books/${encodeURIComponent(String(id))}`, patch);
  return parseBook(data);
}
