import type { Response } from "express";
import AppError from "./AppError";

// Helper to send consistent API success responses
export const sendResponse = <T>(
  res: Response,
  statusCode: number,
  message: string,
  data: T
) => {
  res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

// Helper to validate and convert route :id param to a positive number
export const parseId = (rawId: unknown): number => {
  if (typeof rawId !== "string" || !/^\d+$/.test(rawId) || Number(rawId) <= 0) {
    throw new AppError(400, "Validation Error", [
      { field: "id", message: "Invalid id parameter" },
    ]);
  }
  return Number(rawId);
};
