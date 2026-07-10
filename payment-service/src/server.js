import app from "./app.js";
import env from "./config/env.js";
import logger from "./config/logger.js";

const server = app.listen(env.PORT, () => {
  logger.info(`Payment Service running on http://localhost:${env.PORT}`);
});

process.on("SIGINT", () => {
  logger.warn("Gracefully shutting down Payment Service");

  server.close(() => {
    logger.info("Payment Service stopped");
    process.exit(0);
  });
});