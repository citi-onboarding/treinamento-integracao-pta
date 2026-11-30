import { z } from "zod";

import { bookSchema, createBookSchema, listBooksQuerySchema } from "./books.js";

// Contrato OpenAPI gerado dos schemas Zod. É o que aparece em /docs e /openapi.json.
const json = (schema: z.ZodType) => ({ "application/json": { schema: z.toJSONSchema(schema, { io: "output" }) } });

const problem = {
  type: "object",
  properties: {
    title: { type: "string" },
    status: { type: "integer" },
    detail: { type: "string" },
    requestId: { type: "string" },
    errors: {
      type: "array",
      items: { type: "object", properties: { path: { type: "string" }, message: { type: "string" } } },
    },
  },
};
const problemResponse = (description: string) => ({
  description,
  content: { "application/problem+json": { schema: problem } },
});

export const openapi = {
  openapi: "3.1.0",
  info: { title: "API do treinamento de integração", version: "1.0.0" },
  paths: {
    "/api/v1/books": {
      get: {
        summary: "Lista livros (q pesquisa por título ou autor)",
        parameters: [
          {
            name: "q",
            in: "query",
            required: false,
            description: "Pelo menos 1 caractere. Se não houver busca, omita o parâmetro.",
            schema: z.toJSONSchema(listBooksQuerySchema.shape.q.unwrap()),
          },
        ],
        responses: {
          "200": { description: "Lista de livros", content: json(z.array(bookSchema)) },
          "400": problemResponse("Parâmetro inválido"),
        },
      },
      post: {
        summary: "Cadastra um livro",
        requestBody: { required: true, content: json(createBookSchema) },
        responses: {
          "201": { description: "Livro criado", content: json(bookSchema) },
          "400": problemResponse("Corpo fora do contrato"),
        },
      },
    },
    "/api/v1/books/{id}": {
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
      get: {
        summary: "Busca um livro",
        responses: { "200": { description: "Livro", content: json(bookSchema) }, "404": problemResponse("Não encontrado") },
      },
      patch: {
        summary: "Edita um livro (campos parciais)",
        requestBody: { required: true, content: json(createBookSchema.partial()) },
        responses: {
          "200": { description: "Livro atualizado", content: json(bookSchema) },
          "400": problemResponse("Corpo fora do contrato"),
          "404": problemResponse("Não encontrado"),
        },
      },
      delete: {
        summary: "Exclui um livro",
        responses: { "204": { description: "Sem corpo" }, "404": problemResponse("Não encontrado") },
      },
    },
  },
};
