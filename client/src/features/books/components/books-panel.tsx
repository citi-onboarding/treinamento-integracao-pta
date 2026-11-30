import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useState } from "react";
import type { FormEvent } from "react";
import { ZodError } from "zod";

import { createBook } from "../api/create-book";
import { deleteBook } from "../api/delete-book";
import { updateBook } from "../api/update-book";
import { BOOKS_QUERY_KEY, booksQueryOptions } from "../queries/books-query";

type ProblemDetails = {
  detail?: string;
  requestId?: string;
  errors?: { path: string; message: string }[];
};

// Traduz os três tipos de erro para linhas de texto:
// 1) resposta com status (AxiosError com response), 2) sem resposta (rede ou CORS),
// 3) resposta que não bate com o schema (ZodError).
function describeError(error: unknown): string[] {
  if (axios.isAxiosError(error)) {
    if (error.response) {
      const { status, data, headers } = error.response as { status: number; data: ProblemDetails; headers: Record<string, string> };
      return [
        `Status ${status} · ${data?.detail ?? error.message}`,
        ...(data?.errors ?? []).map((item) => `${item.path || "corpo"}: ${item.message}`),
        `requestId: ${data?.requestId ?? headers["x-request-id"] ?? "n/d"}`,
      ];
    }
    return [`Sem resposta da API (${error.message})`, "Veja o Network e o console do navegador."];
  }
  if (error instanceof ZodError) {
    return ["Contrato quebrado", ...error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`)];
  }
  return [String(error)];
}

export function BooksPanel() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editAuthor, setEditAuthor] = useState("");
  const books = useQuery(booksQueryOptions(search));
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [year, setYear] = useState("");

  const create = useMutation({
    mutationFn: createBook,
    onSuccess: async () => {
      setTitle("");
      setAuthor("");
      setYear("");
      await queryClient.invalidateQueries({ queryKey: BOOKS_QUERY_KEY });
    },
  });

  const update = useMutation({
    mutationFn: (input: { id: string; title: string; author: string }) =>
      updateBook(input.id, { title: input.title, author: input.author }),
    onSuccess: async () => {
      setEditingId(null);
      await queryClient.invalidateQueries({ queryKey: BOOKS_QUERY_KEY });
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteBook(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: BOOKS_QUERY_KEY });
    },
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    create.mutate({ title, author, year: year === "" ? null : Number(year) });
  }

  const error = books.error ?? create.error ?? update.error ?? remove.error;

  return (
    <section>
      <form onSubmit={handleSubmit}>
        <input placeholder="Título" value={title} onChange={(event) => setTitle(event.target.value)} />
        <input placeholder="Autor" value={author} onChange={(event) => setAuthor(event.target.value)} />
        <input placeholder="Ano (opcional)" value={year} inputMode="numeric" onChange={(event) => setYear(event.target.value)} />
        <button type="submit" disabled={create.isPending}>
          {create.isPending ? "Salvando..." : "Cadastrar"}
        </button>
      </form>

      <input
        type="search"
        placeholder="Pesquisar por título ou autor"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      {error ? (
        <div role="alert" className="error">
          {describeError(error).map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      ) : null}

      {books.isPending ? <p>Carregando...</p> : null}
      <ul>
        {books.data?.map((book) => (
          <li key={book.id}>
            {editingId === book.id ? (
              <>
                <input value={editTitle} onChange={(event) => setEditTitle(event.target.value)} />
                <input value={editAuthor} onChange={(event) => setEditAuthor(event.target.value)} />
                <span className="actions">
                  <button type="button" onClick={() => update.mutate({ id: book.id, title: editTitle, author: editAuthor })}>
                    Salvar
                  </button>
                  <button type="button" className="danger" onClick={() => setEditingId(null)}>
                    Cancelar
                  </button>
                </span>
              </>
            ) : (
              <>
                <strong>{book.title}</strong> · {book.author}
                {book.year ? ` · ${book.year}` : ""}
                <span className="actions">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(book.id);
                      setEditTitle(book.title);
                      setEditAuthor(book.author);
                    }}
                  >
                    Editar
                  </button>
                  <button type="button" className="danger" onClick={() => remove.mutate(book.id)}>
                    Excluir
                  </button>
                </span>
              </>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
