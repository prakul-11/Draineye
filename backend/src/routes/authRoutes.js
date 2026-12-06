import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { createUser, findUserByEmail, findUserById, listUsers } from '../services/userStore.js';
import { requireAdmin, requireAuth, signAuthToken } from '../middleware/authMiddleware.js';

const router = Router();

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ ok: false, error: 'Name, email, and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ ok: false, error: 'Password must be at least 6 characters' });
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ ok: false, error: 'An account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    // Public registration always creates citizen accounts
    const user = await createUser({ name, email, passwordHash, role: 'citizen' });
    const token = signAuthToken(user);

    res.status(201).json({ ok: true, token, user });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email?.trim() || !password) {
      return res.status(400).json({ ok: false, error: 'Email and password are required' });
    }

    const userRecord = await findUserByEmail(email);
    if (!userRecord) {
      return res.status(401).json({ ok: false, error: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, userRecord.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ ok: false, error: 'Invalid email or password' });
    }

    const { passwordHash: _omit, ...safeUser } = userRecord;
    const token = signAuthToken(safeUser);

    res.json({ ok: true, token, user: safeUser });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await findUserById(req.user._id);
    if (!user) {
      return res.status(404).json({ ok: false, error: 'User not found' });
    }
    res.json({ ok: true, user });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/users (Admin only — never exposes passwordHash)
router.get('/users', requireAuth, requireAdmin, async (_req, res, next) => {
  try {
    const users = await listUsers();
    res.json({ ok: true, count: users.length, data: users });
  } catch (err) {
    next(err);
  }
});

export default router;
