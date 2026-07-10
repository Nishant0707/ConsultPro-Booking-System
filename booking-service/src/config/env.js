import dotenv from "dotenv";

dotenv.config();

const env = {
  NODE_ENV: process.env.NODE_ENV || "development",

  PORT: Number(process.env.PORT) || 5000,

  MONGO_URI: process.env.MONGO_URI,

  JWT_SECRET: process.env.JWT_SECRET,

  FRONTEND_URL: process.env.FRONTEND_URL || "http://localhost:5173",

  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,

  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,

  GOOGLE_CALLBACK_URL: process.env.GOOGLE_CALLBACK_URL,

  INTERNAL_SERVICE_SECRET: process.env.INTERNAL_SERVICE_SECRET,
};

export default env;