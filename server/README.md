# api-treinamento-integracao

API pequena de livros para o treinamento **Integração front e back**. Express 5 + Zod, sem banco de dados e sem Docker: os livros ficam em memória e voltam ao estado inicial quando a API reinicia.

O front que consome esta API está em `web-treinamento-integracao`.

## Como rodar

Pré-requisito: Node.js 22 ou superior.

```bash
cp .env.example .env
npm install
npm run dev
```

A API sobe em `http://localhost:3001`.

| Endereço | O que é |
| --- | --- |
| `http://localhost:3001/docs` | Swagger: o contrato, com "Try it out" |
| `http://localhost:3001/openapi.json` | O mesmo contrato em JSON |
| `http://localhost:3001/health` | Resposta `{"status":"ok"}` se a API está no ar |

## Endpoints

| Método | Caminho | O que faz |
| --- | --- | --- |
| GET | `/api/v1/books` | Lista livros. `?q=` pesquisa por título ou autor (não aceita valor vazio) |
| GET | `/api/v1/books/:id` | Busca um livro |
| POST | `/api/v1/books` | Cadastra: `title` (1 a 200), `author` (1 a 120), `year` inteiro opcional e anulável |
| PATCH | `/api/v1/books/:id` | Edita campos do livro |
| DELETE | `/api/v1/books/:id` | Exclui (resposta 204, sem corpo) |

## Como a API responde

- **Sucesso:** JSON no formato do contrato. `year` pode ser `null`.
- **Erro:** Problem Details (RFC 9457), com `title`, `status`, `detail`, `requestId` e, em erros de validação, `errors` (campo e motivo).
- **`x-request-id`:** vem em toda resposta e também aparece no log do terminal. É o fio que liga uma requisição da tela à linha do log.

## Configuração (`.env`)

| Variável | Para que serve |
| --- | --- |
| `PORT` | Porta da API (padrão `3001`) |
| `CORS_ORIGINS` | Origens do navegador autorizadas, separadas por vírgula. Protocolo, host e porta contam: `localhost` e `127.0.0.1` são origens diferentes |

## Estrutura

```
src/
  server.ts    # app, requestId, CORS, rotas
  books.ts     # schemas Zod e rotas de livros
  openapi.ts   # contrato OpenAPI gerado dos schemas
  problem.ts   # erros no formato Problem Details
```
