import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import User from '../models/User.js';
import { isMongoConnected } from '../config/db.js';

const DEMO_ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'admin@draineye.city').trim().toLowerCase();
const DEMO_ADMIN_PASS =
  process.env.ADMIN_PASSWORD || process.env.DEMO_ADMIN_PASSWORD || 'admin123';

// In-memory user list for fallback mode when MONGODB_URI is not configured
let userSeq = 1;
const memoryUsers = [
  {
    _id: `user-${userSeq++}`,
    name: 'Municipal Admin',
    email: DEMO_ADMIN_EMAIL,
    passwordHash: bcrypt.hashSync(DEMO_ADMIN_PASS, 10),
    role: 'admin',
    createdAt: new Date().toISOString(),
  },
];

export async function seedAdminIfEmpty() {
  if (!isMongoConnected()) return;
  const existing = await User.findOne({ email: DEMO_ADMIN_EMAIL });
  if (!existing) {
    const passwordHash = await bcrypt.hash(DEMO_ADMIN_PASS, 10);
    await User.create({
      name: 'Municipal Admin',
      email: DEMO_ADMIN_EMAIL,
      passwordHash,
      role: 'admin',
    });
    console.log('[DB] Seeded default municipal admin account');
  }
}

export async function findUserByEmail(email) {
  const normalized = email.trim().toLowerCase();
  if (isMongoConnected()) {
    return User.findOne({ email: normalized }).lean();
  }
  return memoryUsers.find((u) => u.email === normalized) || null;
}

export async function findUserById(id) {
  if (isMongoConnected()) {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    return User.findById(id).select('-passwordHash').lean();
  }
  const found = memoryUsers.find((u) => u._id === id);
  if (!found) return null;
  const { passwordHash: _omit, ...safeUser } = found;
  return safeUser;
}

export async function createUser({ name, email, passwordHash, role = 'citizen' }) {
  const normalized = email.trim().toLowerCase();
  if (isMongoConnected()) {
    const doc = await User.create({
      name: name.trim(),
      email: normalized,
      passwordHash,
      role,
    });
    const obj = doc.toObject();
    delete obj.passwordHash;
    return obj;
  }

  const record = {
    _id: `user-${userSeq++}`,
    name: name.trim(),
    email: normalized,
    passwordHash,
    role,
    createdAt: new Date().toISOString(),
  };
  memoryUsers.push(record);
  const { passwordHash: _omit, ...safeUser } = record;
  return safeUser;
}

export async function listUsers() {
  if (isMongoConnected()) {
    return User.find().select('-passwordHash').sort({ createdAt: -1 }).lean();
  }
  return memoryUsers
    .map(({ passwordHash: _omit, ...safeUser }) => safeUser)
    .reverse();
}
