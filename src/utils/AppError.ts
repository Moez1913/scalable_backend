import type { IErrorField } from "../types";

class AppError extends Error {
  public readonly statusCode: number;
  public readonly errors?: IErrorField[];

  constructor(statusCode: number, message: string, errors?: IErrorField[]) {
    super(message);
    this.statusCode = statusCode;
    if (errors) {
      this.errors = errors;
    }
    Object.setPrototypeOf(this, AppError.prototype);
    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;
