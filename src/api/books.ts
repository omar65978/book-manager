import { http } from "@/lib/http";
import type { Book, NewBook } from "@/types";

export async function fetchBooks(signal?: AbortSignal): Promise<Book[]> {
  const { data } = await http.get<Book[]>("/books", { signal });
  return data;
}

export async function fetchBook(id: string | number, signal?: AbortSignal): Promise<Book> {
  const { data } = await http.get<Book>(`/books/${id}`, { signal });
  return data;
}

export async function createBook(book: NewBook): Promise<Book> {
  const { data } = await http.post<Book>("/books", book);
  return data;
}

export async function updateBook(id: number, patch: Partial<Book>): Promise<Book> {
  const { data } = await http.patch<Book>(`/books/${id}`, patch);
  return data;
}

export async function searchBooksByTitle(title: string, signal?: AbortSignal): Promise<Book[]> {
  const { data } = await http.get<Book[]>("/books", {
    params: { title },
    signal,
  });
  return data;
}
