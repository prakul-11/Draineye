import mongoose from 'mongoose';
import DrainReport from '../models/DrainReport.js';
import RiskZone from '../models/RiskZone.js';
import { INITIAL_REPORTS, INITIAL_ZONES } from '../data/seedData.js';
import { seedAdminIfEmpty } from '../services/userStore.js';

async function seedIfEmpty() {
  const [reportCount, zoneCount] = await Promise.all([
    DrainReport.countDocuments(),
    RiskZone.countDocuments(),
  ]);

  if (reportCount === 0) {
    await DrainReport.insertMany(INITIAL_REPORTS);
    console.log('[DB] Seeded initial drain reports');
  }
  if (zoneCount === 0) {
    await RiskZone.insertMany(INITIAL_ZONES);
    console.log('[DB] Seeded initial risk zones');
  }
}

/**
 * Connect to MongoDB Atlas when MONGODB_URI is configured.
 * Falls back cleanly to in-memory storage when MONGODB_URI is empty.
 */
export async function connectDB() {
  const uri = process.env.MONGODB_URI?.trim();

  if (!uri || uri.includes('<username>')) {
    console.warn('[DB] MONGODB_URI not configured yet — using in-memory fallback store.');
    return false;
  }

  try {
    const conn = await mongoose.connect(uri);
    console.log(`[DB] Connected to MongoDB: ${conn.connection.host}`);
    await seedIfEmpty();
    await seedAdminIfEmpty();
    return true;
  } catch (err) {
    console.error(`[DB] Connection error: ${err.message} — using in-memory fallback store.`);
    return false;
  }
}

export function isMongoConnected() {
  return mongoose.connection.readyState === 1;
}
