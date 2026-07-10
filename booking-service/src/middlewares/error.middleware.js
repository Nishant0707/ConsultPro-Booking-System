import logger from "../config/logger.js";

const errorMiddleware = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;

  const errorResponse = {
    success: false,
    statusCode,
    message: err.message || "Internal Server Error",
    errors: err.errors || [],
    timestamp: new Date().toISOString(),
  };

  if (process.env.NODE_ENV !== "production") {
    errorResponse.stack = err.stack;
  }

  logger.error(
    `${req.method} ${req.originalUrl} ${statusCode} - ${err.message}`
  );

  if (err.stack && process.env.NODE_ENV !== "production") {
    logger.error(err.stack);
  }

  return res.status(statusCode).json(errorResponse);
};

export default errorMiddleware;