import { closePool, testDatabaseConnection } from "../database/pool";
import app from "./app";
import { env } from "./config/env";

async function startServer() {
  try {
    await testDatabaseConnection();
    console.log("PostgreSQL connection verified.");
  } catch (err) {
    console.error(
      "Startup PostgreSQL connection check failed:",
      err instanceof Error ? err.message : err
    );
    process.exit(1);
  }

  const server = app.listen(env.PORT, () => {
    console.log(`AI Menor API running on port ${env.PORT} (${env.NODE_ENV})`);
  });
  server.requestTimeout = 65000;
  server.headersTimeout = 66000;

  const shutdown = async (signal: string) => {
    console.log(`Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await closePool();
      process.exit(0);
    });
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

void startServer();
