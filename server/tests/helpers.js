import { before, after, beforeEach } from 'node:test';
import mongoose from 'mongoose';

process.env.NODE_ENV = 'test';
const { connectDb, disconnectDb } = await import('../src/db.js');
const { config } = await import('../src/config.js');
const { createApp } = await import('../src/app.js');

export const app = createApp();

/** Branche une base de test vide autour de chaque fichier de tests. */
export function useTestDb() {
  before(async () => {
    await connectDb(config.mongoUri);
    await mongoose.connection.syncIndexes();
  });
  beforeEach(async () => {
    const collections = await mongoose.connection.db.collections();
    await Promise.all(collections.map((c) => c.deleteMany({})));
  });
  after(async () => {
    await mongoose.connection.db.dropDatabase();
    await disconnectDb();
  });
}
