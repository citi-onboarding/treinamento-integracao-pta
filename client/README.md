# web-treinamento-integracao

Front de livros para o treinamento **Integração front e back**. Vite + React 19 + axios + Zod + TanStack Query. A ligação com a API já vem pronta: você vai ler, usar e depurar.

A API que ele consome está em `api-treinamento-integracao` e precisa estar no ar em `http://localhost:3001`.

## Como rodar

Pré-requisito: Node.js 22 ou superior.

```bash
cp .env.example .env
npm install
npm run dev
```

Abra `http://localhost:5173`.

`VITE_API_URL` (no `.env`) é a origem da API, sem caminho. O Vite só lê o `.env` quando sobe: ao mudar, reinicie o `npm run dev`.

## Onde está a ligação

| Arquivo | O que faz |
| --- | --- |
| `src/shared/lib/api/http.ts` | Instância do axios: `baseURL` (de `VITE_API_URL`) e timeout de 10 s |
| `src/features/books/types/book.ts` | Schemas Zod do livro, espelhando o contrato da API |
| `src/features/books/api/get-books.ts` | `GET api/v1/books`: chama o axios e valida a resposta com Zod |
| `src/features/books/api/create-book.ts` | `POST api/v1/books` |
| `src/features/books/queries/books-query.ts` | Query do TanStack Query (a chave inclui o texto de busca) |
| `src/features/books/components/books-panel.tsx` | Tela: lista, formulário e mensagem de erro |

A mensagem de erro da tela distingue três casos: resposta com status (mostra `detail`, `errors` e `requestId`), sem resposta (rede ou CORS) e resposta que não bate com o schema (`ZodError`, "Contrato quebrado").

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento (porta 5173) |
| `npm run typecheck` | Checagem de tipos |
| `npm run build` | Checagem de tipos e build de produção |
