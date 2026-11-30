import { http } from "../../../shared/lib/api/http";
import { bookSchema } from "../types/book";
import type { UpdateBookInput } from "../types/book";

export async function updateBook(id: string, input: UpdateBookInput) {
  const response = await http.put(`api/v1/books/${id}`, { titulo: input.title, author: input.author });
  return bookSchema.parse(response.data);
}
