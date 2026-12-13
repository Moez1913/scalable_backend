import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import config from "../config";
import { pool } from "../config/db";
import type { UserRole } from "../types";
import AppError from "../utils/AppError";

const auth = (...roles: UserRole[]) => {
  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader) {
        throw new AppError(401, "Unauthorized: Token is missing");
      }

      // Support both "Bearer <token>" and raw "<token>"
      const token = authHeader.startsWith("Bearer ")
        ? authHeader.slice(7).trim()
        : authHeader.trim();

      if (!token) {
        throw new AppError(401, "Unauthorized: Token is missing");
      }

      const decoded = jwt.verify(token, config.jwt_secret) as JwtPayload;
      if (!decoded || typeof decoded.id !== "number") {
        throw new AppError(401, "Unauthorized: Invalid token");
      }

      const userResult = await pool.query(
        `SELECT id, role FROM users WHERE id = $1`,
        [decoded.id]
      );

      if (userResult.rows.length === 0) {
        throw new AppError(401, "Unauthorized: User not found");
      }

      const user = userResult.rows[0] as { id: number; role: UserRole };

      // Valid token but wrong role -> 403 Forbidden
      if (roles.length > 0 && !roles.includes(user.role)) {
        throw new AppError(403, "Forbidden: You do not have permission");
      }

      req.user = { id: user.id, role: user.role };
      next();
    } catch (error) {
      next(error);
    }
  };
};

export default auth;