import app from "./app.js";
import env from "./config/env.js";
import logger from "./config/logger.js";
import { connectDatabase } from "./config/database.js";

const startServer = async () => {
  await connectDatabase();

  const server = app.listen(env.PORT, () => {
    logger.info(
      `Booking Service running on http://localhost:${env.PORT}`
    );
  });

  process.on("SIGINT", async () => {
    logger.warn("Gracefully shutting down...");

    server.close(() => {
      logger.info("HTTP Server Closed");
      process.exit(0);
    });
  });
};

startServer();