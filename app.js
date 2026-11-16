import fs from "fs";
import express from "express";
import pinoHttp from "pino-http";
import swaggerUi from "swagger-ui-express";

import { logger } from "./src/config/logger.js";
import notFoundMiddleware from "./src/middlewares/not-found.middleware.js";
import errorMiddleware from "./src/middlewares/error.middleware.js";

import authRoutes from "./src/modules/auth/auth.routes.js";

const swaggerDocument = JSON.parse(
  fs.readFileSync(new URL("./swagger.json", import.meta.url), "utf-8")
);

const app = express();

app.use(
  pinoHttp({
    logger,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Swagger Interactive Documentation
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.get("/api-docs.json", (req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.json(swaggerDocument);
});

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is healthy",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/v1/auth", authRoutes);

// 404 Not Found Middleware
app.use(notFoundMiddleware);

// Global Error Middleware
app.use(errorMiddleware);

export default app;
