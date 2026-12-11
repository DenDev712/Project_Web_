import { Router } from 'express';
import { AppError } from '../errors.js';
import { readAll, writeAll, toPublicUser } from '../store.js';
import { asyncHandler } from '../middleware/errors.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// GET /api/users
router.get('/', asyncHandler(async (req, res) => {
  const users = await readAll('users');
  res.json(users.map(toPublicUser));
}));

// GET /api/users/:id
router.get('/:id', asyncHandler(async (req, res) => {
  const users = await readAll('users');
  const user = users.find((u) => u.id === req.params.id);
  if (!user) throw new AppError('User not found', 404);
  res.json(toPublicUser(user));
}));

// PUT /api/users/:id  { displayName?, bio? }  (own profile only)
router.put('/:id', requireAuth, asyncHandler(async (req, res) => {
  if (req.user.id !== req.params.id) {
    throw new AppError('You can only edit your own profile', 403);
  }

  const users = await readAll('users');
  const user = users.find((u) => u.id === req.params.id);
  if (!user) throw new AppError('User not found', 404);

  const { displayName, bio } = req.body;
  if (displayName !== undefined) user.displayName = displayName;
  if (bio !== undefined) user.bio = bio;

  await writeAll('users', users);
  res.json(toPublicUser(user));
}));

// DELETE /api/users/:id  (own account only; also removes their posts and sessions)
router.delete('/:id', requireAuth, asyncHandler(async (req, res) => {
  if (req.user.id !== req.params.id) {
    throw new AppError('You can only delete your own account', 403);
  }

  await writeAll('users', (await readAll('users')).filter((u) => u.id !== req.params.id));
  await writeAll('posts', (await readAll('posts')).filter((p) => p.userId !== req.params.id));
  await writeAll('sessions', (await readAll('sessions')).filter((s) => s.userId !== req.params.id));
  res.status(204).end();
}));

export default router;
