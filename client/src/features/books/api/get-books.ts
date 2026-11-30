import { http } from "../../../shared/lib/api/http";
import { bookListSchema } from "../types/book";

export async function getBooks(search = "") {
  const q = search.trim();
  // A API rejeita `q` vazio com 400, então sem busca o parâmetro nem é enviado.
  const response = await http.get("api/v1/books", { params: { q: q || undefined } });
  // A resposta só vira dado da tela se bater com o schema (senão: ZodError).
  return bookListSchema.parse(response.data);
}
