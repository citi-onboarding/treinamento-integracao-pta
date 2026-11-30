import { http } from "../../../shared/lib/api/http";
import { bookSchema } from "../types/book";

export async function deleteBook(id: string) {
  const response = await http.delete("api/v1/books", { params: { id } });
  bookSchema.parse(response.data);
}
