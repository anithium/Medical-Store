import type { ErrorRequestHandler } from "express";

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  const status = Number(error?.statusCode ?? 500);
  if (status >= 500) console.error(error);
  res.status(status).json({
    error: {
      code: error?.code ?? "INTERNAL_ERROR",
      message: status >= 500 ? "An unexpected error occurred." : error.message
    }
  });
};
