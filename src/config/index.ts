import dotenv from "dotenv";
import path from "path";

dotenv.config({
    path:path.join(process.cwd(),".env")
})

const config = {
  dbUrl: process.env.DATABASE_URL || process.env.DB_URL || "",
  port: process.env.PORT || 3000,
  jwt_secret: process.env.JWT_SECRET as string,
  expires_in: process.env.JWT_EXPIRES_IN || process.env.EXp_IN || "7d",
};

export default config;