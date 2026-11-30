import { z } from "zod";

// Espelho do contrato da API (/docs). O front não lê o contrato sozinho:
// um campo a mais, a menos ou um `nullable` esquecido vira erro aqui.
export const bookSchema = z.object({
  id: z.string(),
  title: z.string(),
  author: z.string(),
  year: z.number().int().nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const bookListSchema = z.array(bookSchema);

export type Book = z.infer<typeof bookSchema>;
// Corpo do POST. Quem valida de verdade é a API: título e autor obrigatórios, ano opcional.
export type CreateBookInput = { title: string; author: string; year?: number | null };

export type UpdateBookInput = Partial<CreateBookInput>;
