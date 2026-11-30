import { http } from "../../../shared/lib/api/http";
import { bookListSchema } from "../types/book";

export async function searchBooks(term: string) {
  const response = await http.get("api/v1/books", { params: { search: term.trim() } });
  return bookListSchema.parse(response.data);
}
