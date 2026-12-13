import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import config from "../../config";
import { pool } from "../../config/db";
import type { ILoginPayload, ISignupPayload, UserRole } from "../../types";
import AppError from "../../utils/AppError";

const signUpUser = async (payload: ISignupPayload) => {
  const { name, email, password, role } = payload;

  const existingUser = await pool.query(
    `SELECT id FROM users WHERE email = $1`,
    [email]
  );

  if (existingUser.rows.length > 0) {
    throw new AppError(409, "Email is already registered");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  // Never return password in response
  const result = await pool.query(
    `
      INSERT INTO users (name, email, password, role)
      VALUES ($1, $2, $3, $4)
      RETURNING id, name, email, role, created_at, updated_at
    `,
    [name, email, hashedPassword, role]
  );

  return result.rows[0];
};

const loginUser = async (payload: ILoginPayload) => {
  const { email, password } = payload;

  const userResult = await pool.query(
    `SELECT id, name, email, password, role FROM users WHERE email = $1`,
    [email]
  );

  if (userResult.rows.length === 0) {
    throw new AppError(401, "Invalid email or password");
  }

  const user = userResult.rows[0] as {
    id: number;
    name: string;
    email: string;
    password: string;
    role: UserRole;
  };

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = jwt.sign(
    { id: user.id, role: user.role },
    config.jwt_secret,
    {
      expiresIn: config.expires_in as NonNullable<
        jwt.SignOptions["expiresIn"]
      >,
    }
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

export const authService = {
  signUpUser,
  loginUser,
};
