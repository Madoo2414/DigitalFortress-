import { env } from "../config/env.js";
import { logger } from "../config/logger.js";

const errorMiddleware = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";

  // Log the error
  logger.error(
    {
      err,
      method: req.method,
      url: req.originalUrl,
    },
    "Request error",
  );

  // Hide unexpected errors in production
  if (!err.isOperational && env.NODE_ENV === "production") {
    statusCode = 500;
    message = "Internal Server Error";
  }

  res.status(statusCode).json({
    success: false,
    status: err.status || "error",
    message,
    ...(err.errors && {
      errors: err.errors,
    }),
    ...(env.NODE_ENV === "development" && {
      stack: err.stack,
    }),
  });
};

export default errorMiddleware;
