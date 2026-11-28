import mongoose from 'mongoose';
import { env } from './env.js';

export const disconnectDatabase = async (): Promise<void> => {
  await mongoose.disconnect();
};

export const connectDatabase = async (): Promise<void> => {
  mongoose.set('strictQuery', true);
  await mongoose.connect(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 10_000,
  });
  console.info('MongoDB connection established');
};
