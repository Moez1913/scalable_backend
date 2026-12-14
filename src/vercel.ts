import type { Request, Response } from "express";
import app from "./app";
import { initDb } from "./config/db";

let isDbInitialized = false;

export default async function handler(req: Request, res: Response) {
  if (!isDbInitialized) {
    await initDb();
    isDbInitialized = true;
  }

  return app(req, res);
}
