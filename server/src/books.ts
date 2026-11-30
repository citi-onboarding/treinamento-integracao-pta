import { randomUUID } from "node:crypto";
import { Router } from "express";
import { z } from "zod";

import { HttpError } from "./problem.js";

// O contrato nasce destes schemas Zod: /openapi.json é gerado a partir deles.
export const bookSchema = z.object({
  id: z.string(),
  title: z.string(),
  author: z.string(),
  year: z.number().int().nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const createBookSchema = z.strictObject({
  title: z.string().trim().min(1).max(200),
  author: z.string().trim().min(1).max(120),
  year: z.number().int().min(1).max(2100).nullable().optional(),
});

export const updateBookSchema = createBookSchema.partial();

// Um `q` vazio é rejeitado (400): quem chama deve omitir o parâmetro.
export const listBooksQuerySchema = z.object({
  q: z.string().trim().min(1).max(100).optional(),
});

type Book = z.infer<typeof bookSchema>;

// "Banco" em memória: some quando a API reinicia, o que é bom para a aula.
const now = () => new Date().toISOString();
const books: Book[] = [
  { id: randomUUID(), title: "Dom Casmurro", author: "Machado de Assis", year: 1899, createdAt: now(), updatedAt: now() },
];

function findBook(id: string) {
  const book = books.find((item) => item.id === id);
  if (!book) throw new HttpError(404, "Not Found", `Book ${id} was not found.`);
  return book;
}

export const booksRouter = Router();

booksRouter.get("/", (request, response) => {
  const { q } = listBooksQuerySchema.parse(request.query);
  const term = q?.toLowerCase();
  const result = term
    ? books.filter((book) => book.title.toLowerCase().includes(term) || book.author.toLowerCase().includes(term))
    : books;
  response.json(result);
});

booksRouter.get("/:id", (request, response) => {
  response.json(findBook(request.params.id));
});

booksRouter.post("/", (request, response) => {
  const input = createBookSchema.parse(request.body);
  const book: Book = { id: randomUUID(), year: null, ...input, createdAt: now(), updatedAt: now() } as Book;
  books.push(book);
  response.status(201).json(book);
});

booksRouter.patch("/:id", (request, response) => {
  const book = findBook(request.params.id);
  Object.assign(book, updateBookSchema.parse(request.body), { updatedAt: now() });
  response.json(book);
});

booksRouter.delete("/:id", (request, response) => {
  const book = findBook(request.params.id);
  books.splice(books.indexOf(book), 1);
  response.status(204).end();
});
