import { http } from "../../../shared/lib/api/http";
import { bookSchema } from "../types/book";
import type { UpdateBookInput } from "../types/book";

export async function updateBook(id: string, input: UpdateBookInput) {
  const response = await http.patch(`api/v1/books/${id}`, input);
  return bookSchema.parse(response.data);
}
