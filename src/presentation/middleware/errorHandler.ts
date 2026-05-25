import { Request, Response, NextFunction } from "express";
import { DomainError } from "../../domain/errors/DomainError";

/** Centraliza respuestas de error para mantener controladores delgados. */
export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof DomainError) {
    res.status(err.httpStatus).json({
      error: {
        code: err.code,
        message: err.message,
      },
    });
    return;
  }

  console.error(err);
  res.status(500).json({
    error: {
      code: "INTERNAL_ERROR",
      message: "Error interno del servidor.",
    },
  });
}
