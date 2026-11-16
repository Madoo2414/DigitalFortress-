import app from "./app.js";

import { env } from "./src/config/env.js";
import { connectDatabase } from "./src/config/database.js";
import { logger } from "./src/config/logger.js";

const startServer = async () => {
  try {
    await connectDatabase();

    app.listen(env.PORT, () => {
      logger.info(`Server running on port ${env.PORT}`);
      logger.info(`Environment: ${env.NODE_ENV}`);
    });
  } catch (error) {
    logger.fatal({ err: error }, "Failed to start application");
    process.exit(1);
  }
};

startServer();
