import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { AppError } from '../errors.js';
import { readAll, writeAll } from '../store.js';
import { asyncHandler } from '../middleware/errors.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// GET /api/posts?userId=...   (newest first)
router.get('/', asyncHandler(async (req, res) => {
  let posts = await readAll('posts');
  if (req.query.userId) {
    posts = posts.filter((p) => p.userId === req.query.userId);
  }
  posts.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json(posts);
}));

// GET /api/posts/:id
router.get('/:id', asyncHandler(async (req, res) => {
  const posts = await readAll('posts');
  const post = posts.find((p) => p.id === req.params.id);
  if (!post) throw new AppError('Post not found', 404);
  res.json(post);
}));

// POST /api/posts  { text }
router.post('/', requireAuth, asyncHandler(async (req, res) => {
  const text = (req.body.text || '').trim();
  if (!text) throw new AppError('text is required', 400);
  if (text.length > 280) throw new AppError('text must be 280 characters or less', 400);

  const posts = await readAll('posts');
  const post = {
    id: randomUUID(),
    userId: req.user.id,
    username: req.user.username,
    text,
    repostOf: null,
    createdAt: new Date().toISOString(),
  };
  posts.push(post);
  await writeAll('posts', posts);
  res.status(201).json(post);
}));

// POST /api/posts/:id/repost
router.post('/:id/repost', requireAuth, asyncHandler(async (req, res) => {
  const posts = await readAll('posts');
  const original = posts.find((p) => p.id === req.params.id);
  if (!original) throw new AppError('Post not found', 404);

  // Reposting a repost points at the original post
  const rootId = original.repostOf || original.id;
  if (posts.some((p) => p.repostOf === rootId && p.userId === req.user.id)) {
    throw new AppError('You already reposted this post', 409);
  }

  const repost = {
    id: randomUUID(),
    userId: req.user.id,
    username: req.user.username,
    text: '',
    repostOf: rootId,
    createdAt: new Date().toISOString(),
  };
  posts.push(repost);
  await writeAll('posts', posts);
  res.status(201).json(repost);
}));

// DELETE /api/posts/:id  (own posts only)
router.delete('/:id', requireAuth, asyncHandler(async (req, res) => {
  const posts = await readAll('posts');
  const post = posts.find((p) => p.id === req.params.id);
  if (!post) throw new AppError('Post not found', 404);
  if (post.userId !== req.user.id) {
    throw new AppError('You can only delete your own posts', 403);
  }

  // Also remove reposts of this post
  await writeAll('posts', posts.filter((p) => p.id !== post.id && p.repostOf !== post.id));
  res.status(204).end();
}));

export default router;
