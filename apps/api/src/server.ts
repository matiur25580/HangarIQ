import { app } from './app.js';
import { env } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';

const start = async () => {
  await connectDatabase();
  const server = app.listen(env.PORT, () => {
    console.info(`HangarIQ API listening on port ${env.PORT} (${env.NODE_ENV})`);
  });

  const shutdown = (signal: string) => {
    console.info(`${signal} received; shutting down gracefully`);
    server.close(async (error) => {
      if (error) {
        console.error('Error while closing HTTP server:', error);
        process.exit(1);
      }
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
};

start().catch((error: unknown) => {
  console.error('Failed to start HangarIQ API:', error);
  process.exit(1);
});
