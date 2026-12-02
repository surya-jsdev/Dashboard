import dotenv from 'dotenv';

dotenv.config();

const parsePort = (rawPort: string | undefined, fallback: number): number => {
  const parsed = Number(rawPort);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

export const env = {
  port: parsePort(process.env.PORT, 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/daily-finance',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  useMemoryDb: process.env.USE_MEMORY_DB === 'true',
} as const;
