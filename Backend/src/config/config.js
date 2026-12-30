import "dotenv/config";

if (!process.env.PORT) {
  throw new Error("PORT is not defined in the environment variables");
}

if (!process.env.MONGO_URI) {
  throw new Error("MONGO_URI is not defined in the environment variables");
}

if (!process.env.CLIENT_URL) {
  throw new Error("CLIENT_URL is not defined in the environment variables");
}

if (!process.env.REDIS_URL) {
  throw new Error("REDIS_URL is not defined in the environment variables");
}

if (!process.env.BREVO_API_KEY) {
  throw new Error("BREVO_API_KEY is not defined in the environment variables");
}

if (!process.env.EMAIL_FROM_EMAIL) {
  throw new Error(
    "EMAIL_FROM_EMAIL is not defined in the environment variables",
  );
}

if (!process.env.EMAIL_FROM_NAME) {
  throw new Error(
    "EMAIL_FROM_NAME is not defined in the environment variables",
  );
}

if (!process.env.TELEGRAM_BOT_TOKEN) {
  throw new Error(
    "TELEGRAM_BOT_TOKEN is not defined in the environment variables",
  );
}

if (!process.env.TELEGRAM_CHAT_IDS) {
  throw new Error(
    "TELEGRAM_CHAT_IDS is not defined in the environment variables",
  );
}

if (!process.env.GROQ_API_KEY) {
  throw new Error("GROQ_API_KEY is not defined in the environment variables");
}

if (!process.env.GROQ_MODEL) {
  throw new Error("GROQ_MODEL is not defined in the environment variables");
}
if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is not defined in the environment variables");
}

if (!process.env.JWT_EXPIRES_IN) {
  throw new Error("JWT_EXPIRES_IN is not defined in the environment variables");
}

if (!process.env.BREVO_SEND_URL) {
  throw new Error("BREVO_SEND_URL is not defined in the environment variables");
}

if (!process.env.GOOGLE_CLIENT_ID) {
  throw new Error("GOOGLE_CLIENT_ID is not defined in the environment variables");
}

export const config = {
  PORT: Number(process.env.PORT) || 8000,
  MONGO_URI: process.env.MONGO_URI,
  REDIS_URL: process.env.REDIS_URL || "redis://default:6379",
  CLIENT_URLS: (process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean),
  BREVO_API_KEY: process.env.BREVO_API_KEY || "",
  BREVO_SEND_URL: process.env.BREVO_SEND_URL || "",
  EMAIL_FROM_EMAIL: process.env.EMAIL_FROM_EMAIL || "noreply@outagecopilot.com",
  EMAIL_FROM_NAME: process.env.EMAIL_FROM_NAME || "Outage Copilot",
  statusCheckIntervalMs: Number(process.env.STATUS_CHECK_INTERVAL_MS) || 60000,
  TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN,
  TELEGRAM_CHAT_IDS: (process.env.TELEGRAM_CHAT_IDS || "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean),
  GROQ_API_KEY: process.env.GROQ_API_KEY || "",
  GROQ_MODEL: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
  JWT_SECRET: process.env.JWT_SECRET || "default-secret",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "1h",
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || "",
  NODE_ENV: process.env.NODE_ENV || "development",
};
