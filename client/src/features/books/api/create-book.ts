import { http } from "../../../shared/lib/api/http";
import { bookSchema } from "../types/book";
import type { CreateBookInput } from "../types/book";

export async function createBook(input: CreateBookInput) {
  // O corpo vai como está: se não cumprir o contrato, a API responde 400 com `errors`.
  const response = await http.post("api/v1/books", input);
  return bookSchema.parse(response.data);
}
