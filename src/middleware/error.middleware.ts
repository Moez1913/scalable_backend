import type { NextFunction, Request, Response } from "express";
import AppError from "../utils/AppError";

interface PgError {
  code?: string;
}

const errorMiddleware = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors ? { errors: err.errors } : {}),
    });
    return;
  }

  if (err instanceof SyntaxError && "body" in err) {
    res.status(400).json({
      success: false,
      message: "Invalid JSON payload",
    });
    return;
  }

  if (
    err instanceof Error &&
    (err.name === "JsonWebTokenError" ||
      err.name === "TokenExpiredError" ||
      err.name === "NotBeforeError")
  ) {
    res.status(401).json({
      success: false,
      message: "Unauthorized: Invalid or expired token",
    });
    return;
  }

  const pgErr = err as PgError;
  if (pgErr && typeof pgErr.code === "string") {
    if (pgErr.code === "23505") {
      res.status(409).json({
        success: false,
        message: "Resource already exists",
      });
      return;
    }

    if (pgErr.code === "23503" || pgErr.code === "22P02" || pgErr.code === "23514") {
      res.status(400).json({
        success: false,
        message: "Invalid request data",
      });
      return;
    }
  }

  console.error("Unhandled error:", err);
  res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
};

export default errorMiddleware;
