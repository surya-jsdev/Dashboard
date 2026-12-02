import { createApp } from './app';
import { connectDB, disconnectDB } from './config/db';
import { env } from './config/env';

const startServer = async (): Promise<void> => {
  try {
    await connectDB();
    console.info('MongoDB connection established');

    const app = createApp();
    const server = app.listen(env.port, () => {
      console.info(`API server running on http://localhost:${env.port}`);
    });

    const shutdown = async (signal: string): Promise<void> => {
      console.info(`Received ${signal}. Shutting down gracefully...`);
      server.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => void shutdown('SIGINT'));
    process.on('SIGTERM', () => void shutdown('SIGTERM'));
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

void startServer();
