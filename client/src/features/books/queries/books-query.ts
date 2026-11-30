import { queryOptions } from "@tanstack/react-query";

import { getBooks } from "../api/get-books";
import { searchBooks } from "../api/search-books";

export const BOOKS_QUERY_KEY = ["books"] as const;

export function booksQueryOptions(search = "") {
  return queryOptions({
    // O texto de busca entra na chave: outra busca, outro cache.
    queryKey: [...BOOKS_QUERY_KEY, search.trim()],
    queryFn: () => (search.trim() ? searchBooks(search) : getBooks()),
  });
}
