import { http } from "../../../shared/lib/api/http";

export async function deleteBook(id: string) {
  // A API responde 204 sem corpo: não há o que validar.
  await http.delete(`api/v1/books/${id}`);
}
