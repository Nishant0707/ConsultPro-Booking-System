import dns from "node:dns";
import mongoose from "mongoose";
import env from "./env.js";
import logger from "./logger.js";

dns.setDefaultResultOrder("ipv4first");

export const connectDatabase = async () => {
  try {
    if (!env.MONGO_URI) {
      throw new Error("MONGO_URI is missing in .env");
    }

    mongoose.set("strictQuery", true);

    const connection = await mongoose.connect(env.MONGO_URI, {
      autoIndex: env.NODE_ENV !== "production",
      serverSelectionTimeoutMS: 30000,
      connectTimeoutMS: 30000,
      socketTimeoutMS: 45000,
      tls: true,
    });

    logger.info(`MongoDB Connected: ${connection.connection.host}`);

    mongoose.connection.on("error", (error) => {
      logger.error(`MongoDB Error: ${error.message}`);
    });

    mongoose.connection.on("disconnected", () => {
      logger.warn("MongoDB Disconnected");
    });
  } catch (error) {
    logger.error(`Database Connection Failed: ${error.message}`);

    if (error.code) {
      logger.error(`MongoDB Error Code: ${error.code}`);
    }

    if (error.reason?.servers) {
      for (const [serverName, serverDescription] of error.reason.servers) {
        logger.error(`MongoDB Server: ${serverName}`);
        logger.error(`MongoDB Server Type: ${serverDescription.type}`);

        if (serverDescription.error) {
          logger.error(`MongoDB Server Error Name: ${serverDescription.error.name}`);
          logger.error(`MongoDB Server Error Message: ${serverDescription.error.message}`);
          logger.error(`MongoDB Server Error Code: ${serverDescription.error.code}`);
        }
      }
    }

    process.exit(1);
  }
};