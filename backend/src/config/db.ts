import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { env } from './env';

interface MemoryServerHandle {
  getUri: () => string;
  stop: () => Promise<boolean>;
}

let memoryServer: MemoryServerHandle | null = null;

export const connectDB = async (uriOverride?: string): Promise<void> => {
  let uri = uriOverride || env.mongodbUri;

  if (!uriOverride && env.useMemoryDb) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const dbPath = path.resolve(process.cwd(), '.data', 'mongodb');
    const downloadDir = path.resolve(process.cwd(), '.data', 'mongodb-binaries');
    fs.mkdirSync(dbPath, { recursive: true });
    fs.mkdirSync(downloadDir, { recursive: true });
    memoryServer = await MongoMemoryServer.create({
      binary: {
        downloadDir,
      },
      instance: {
        dbPath,
        storageEngine: 'wiredTiger',
      },
    });
    uri = memoryServer.getUri();
    console.info(`Connected to local embedded MongoDB (persisted at ${dbPath})`);
  }

  await mongoose.connect(uri);
};

export const disconnectDB = async (): Promise<void> => {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
};
