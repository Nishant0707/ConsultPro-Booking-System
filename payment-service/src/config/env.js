import dotenv from "dotenv";

dotenv.config();

const env = {
  NODE_ENV: process.env.NODE_ENV || "development",

  PORT: Number(process.env.PORT) || 5001,

  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,

  STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET,

  FRONTEND_URL: process.env.FRONTEND_URL || "http://localhost:5173",

  BOOKING_SERVICE_URL:
    process.env.BOOKING_SERVICE_URL || "http://localhost:5000/api/v1",

    INTERNAL_SERVICE_SECRET: process.env.INTERNAL_SERVICE_SECRET,
};

export default env;