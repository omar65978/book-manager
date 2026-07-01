import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createBook, fetchBook, fetchBooks, updateBook } from "@/api/books";
import type { Book, NewBook } from "@/types";

export const bookKeys = {
  all: ["books"] as const,
  detail: (id: string | number) => ["books", String(id)] as const,
};

export function useBooksQuery() {
  return useQuery({
    queryKey: bookKeys.all,
    queryFn: ({ signal }) => fetchBooks(signal),
  });
}

export function useBookQuery(id: string | undefined) {
  return useQuery({
    queryKey: bookKeys.detail(id ?? ""),
    queryFn: ({ signal }) => fetchBook(id as string, signal),
    enabled: Boolean(id),
  });
}

export function useCreateBook() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (book: NewBook) => createBook(book),
    onSuccess: (created) => {
      queryClient.setQueryData<Book[]>(bookKeys.all, (prev) =>
        prev ? [...prev, created] : [created],
      );
      queryClient.invalidateQueries({ queryKey: bookKeys.all });
    },
  });
}

export function useToggleRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, read }: { id: number; read: boolean }) => updateBook(id, { read }),
    onMutate: async ({ id, read }) => {
      await queryClient.cancelQueries({ queryKey: bookKeys.all });
      const previous = queryClient.getQueryData<Book[]>(bookKeys.all);
      queryClient.setQueryData<Book[]>(bookKeys.all, (prev) =>
        prev?.map((book) => (book.id === id ? { ...book, read } : book)),
      );
      queryClient.setQueryData<Book>(bookKeys.detail(id), (prev) =>
        prev ? { ...prev, read } : prev,
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(bookKeys.all, context.previous);
      }
    },
    onSettled: (_data, _error, variables) => {
      queryClient.invalidateQueries({ queryKey: bookKeys.all });
      queryClient.invalidateQueries({ queryKey: bookKeys.detail(variables.id) });
    },
  });
}
