import type { NextFunction, Request, Response } from "express";
import type { IErrorField, UserRole } from "../../types";
import AppError from "../../utils/AppError";
import { sendResponse } from "../../utils/sendResponse";
import { authService } from "./auth.service";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const signUpUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, password, role } = req.body ?? {};
    const errors: IErrorField[] = [];

    if (typeof name !== "string" || !name.trim()) {
      errors.push({ field: "name", message: "Name is required" });
    }
    if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
      errors.push({ field: "email", message: "Valid email is required" });
    }
    if (typeof password !== "string" || !password.trim()) {
      errors.push({ field: "password", message: "Password is required" });
    }

    const userRole: UserRole = role === undefined ? "attendee" : role;
    if (userRole !== "attendee" && userRole !== "organizer") {
      errors.push({
        field: "role",
        message: "Role must be either 'attendee' or 'organizer'",
      });
    }

    if (errors.length > 0) {
      throw new AppError(400, "Validation Error", errors);
    }

    const user = await authService.signUpUser({
      name: (name as string).trim(),
      email: (email as string).trim(),
      password: password as string,
      role: userRole,
    });

    sendResponse(res, 201, "User registered successfully", user);
  } catch (error) {
    next(error);
  }
};

const loginUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body ?? {};
    const errors: IErrorField[] = [];

    if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
      errors.push({ field: "email", message: "Valid email is required" });
    }
    if (typeof password !== "string" || !password.trim()) {
      errors.push({ field: "password", message: "Password is required" });
    }

    if (errors.length > 0) {
      throw new AppError(400, "Validation Error", errors);
    }

    const result = await authService.loginUser({
      email: (email as string).trim(),
      password: password as string,
    });

    sendResponse(res, 200, "Login successful", result);
  } catch (error) {
    next(error);
  }
};

export const authController = {
  signUpUser,
  loginUser,
};