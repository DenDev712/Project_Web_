import { Router } from 'express';
import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import { AppError } from '../errors.js';
import { readAll, writeAll, toPublicUser } from '../store.js';
import { asyncHandler } from '../middleware/errors.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(':');
  const attempt = scryptSync(password, salt, 64);
  return timingSafeEqual(attempt, Buffer.from(hash, 'hex'));
}

async function createSession(userId) {
  const sessions = await readAll('sessions');
  const token = randomBytes(32).toString('hex');
  sessions.push({ token, userId, createdAt: new Date().toISOString() });
  await writeAll('sessions', sessions);
  return token;
}

// POST /api/auth/register  { username, password, displayName?, bio? }
router.post('/register', asyncHandler(async (req, res) => {
  const { username, password, displayName, bio } = req.body;
  if (!username || !password) {
    throw new AppError('username and password are required', 400);
  }
  if (password.length < 6) {
    throw new AppError('password must be at least 6 characters', 400);
  }

  const users = await readAll('users');
  if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
    throw new AppError('username already taken', 409);
  }

  const user = {
    id: randomUUID(),
    username,
    displayName: displayName || username,
    bio: bio || '',
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  await writeAll('users', users);

  const token = await createSession(user.id);
  res.status(201).json({ token, user: toPublicUser(user) });
}));

// POST /api/auth/login  { username, password }
router.post('/login', asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    throw new AppError('username and password are required', 400);
  }

  const users = await readAll('users');
  const user = users.find((u) => u.username.toLowerCase() === username.toLowerCase());
  if (!user || !verifyPassword(password, user.passwordHash)) {
    throw new AppError('invalid username or password', 401);
  }

  const token = await createSession(user.id);
  res.json({ token, user: toPublicUser(user) });
}));

// POST /api/auth/logout
router.post('/logout', requireAuth, asyncHandler(async (req, res) => {
  const sessions = await readAll('sessions');
  await writeAll('sessions', sessions.filter((s) => s.token !== req.token));
  res.status(204).end();
}));

// GET /api/auth/me
router.get('/me', requireAuth, (req, res) => {
  res.json(req.user);
});

export default router;
