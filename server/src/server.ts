import { randomUUID } from "node:crypto";
import cors from "cors";
import express from "express";
import swaggerUi from "swagger-ui-express";

import { booksRouter } from "./books.js";
import { openapi } from "./openapi.js";
import { errorHandler, notFound } from "./problem.js";

declare global {
  namespace Express {
    interface Request {
      id: string;
    }
  }
}

const port = Number(process.env.PORT ?? 3001);
const origins = (process.env.CORS_ORIGINS ?? "http://localhost:5173").split(",").map((origin) => origin.trim());

const app = express();

// requestId: nasce aqui, volta no cabeçalho x-request-id e aparece no log e nos erros.
app.use((request, response, next) => {
  request.id = randomUUID();
  response.setHeader("x-request-id", request.id);
  const startedAt = Date.now();
  response.on("finish", () => {
    console.log(`[${request.id}] ${request.method} ${request.originalUrl} -> ${response.statusCode} (${Date.now() - startedAt} ms)`);
  });
  next();
});

// CORS: quem bloqueia é o navegador, mas a regra vem daqui (CORS_ORIGINS).
// exposedHeaders deixa o front ler o x-request-id.
app.use(cors({ origin: origins, exposedHeaders: ["x-request-id"] }));
app.use(express.json());

app.get("/health", (_request, response) => {
  response.json({ status: "ok" });
});
app.get("/openapi.json", (_request, response) => {
  response.json(openapi);
});
app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapi));

app.use("/api/v1/books", booksRouter);

app.use(notFound);
app.use(errorHandler);

app.listen(port, () => {
  console.log(`API no ar em http://localhost:${port}  (docs em /docs, CORS: ${origins.join(", ")})`);
});
