import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";

// Erros no formato Problem Details (RFC 9457): title, status, detail, requestId e,
// na validação, a lista errors com o campo e o motivo.
export class HttpError extends Error {
  constructor(
    public status: number,
    public title: string,
    detail: string,
  ) {
    super(detail);
  }
}

export const notFound: RequestHandler = (request, _response, next) => {
  next(new HttpError(404, "Not Found", `Route ${request.method} ${request.path} was not found.`));
};

export const errorHandler: ErrorRequestHandler = (error, request, response, _next) => {
  const requestId = request.id;

  if (error instanceof ZodError) {
    response.status(400).json({
      title: "Validation Error",
      status: 400,
      detail: "The request did not satisfy the expected contract.",
      requestId,
      errors: error.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message })),
    });
    return;
  }

  if (error instanceof HttpError) {
    response.status(error.status).json({
      title: error.title,
      status: error.status,
      detail: error.message,
      requestId,
    });
    return;
  }

  console.error(`[${requestId}] Unhandled error`, error);
  response.status(500).json({
    title: "Internal Server Error",
    status: 500,
    detail: "An unexpected error occurred.",
    requestId,
  });
};
