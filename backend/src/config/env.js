import dotenv from "dotenv";

dotenv.config();

const parseList = (value, fallback) =>
  (value || fallback)
    .split(",")
    .map((item) => item.trim().replace(/\/+$/, ""))
    .filter(Boolean);

const corsSource = [process.env.CORS_ORIGINS, process.env.CLIENT_URL].filter(Boolean).join(",");

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || "development",
  mongoUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/cloudpulse",
  jwtSecret: process.env.JWT_SECRET || "development-only-change-this-secret",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  corsOrigins: parseList(corsSource, "http://localhost:5173")
};
