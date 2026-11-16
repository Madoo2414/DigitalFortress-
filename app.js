import express from "express";
import pinoHttp from "pino-http";

import { logger } from "./src/config/logger.js";
import notFoundMiddleware from "./src/middlewares/not-found.middleware.js";
import errorMiddleware from "./src/middlewares/error.middleware.js";

import authRoutes from "./src/modules/auth/auth.routes.js";
const app = express();

app.use(
  pinoHttp({
    logger,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Srever is healthy",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/v1/auth", authRoutes);

// 404 Not Found Middleware
app.use(notFoundMiddleware);

// Global Error Middleware
app.use(errorMiddleware);

export default app;
