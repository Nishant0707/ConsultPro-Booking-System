import logger from "../config/logger.js";

const errorMiddleware = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;

  logger.error(`${req.method} ${req.originalUrl} ${statusCode} - ${err.message}`);

  const response = {
    success: false,
    statusCode,
    message: err.message || "Internal Server Error",
    errors: err.errors || [],
    timestamp: new Date().toISOString(),
  };

  if (process.env.NODE_ENV !== "production") {
    response.stack = err.stack;
  }

  return res.status(statusCode).json(response);
};

export default errorMiddleware;