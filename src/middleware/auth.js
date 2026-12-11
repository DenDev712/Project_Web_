import { AppError } from '../errors.js';
import { readAll, toPublicUser } from '../store.js';
import { asyncHandler } from './errors.js';

// Expects header:  Authorization: Bearer <token>
export const requireAuth = asyncHandler(async (req, res, next) => {
  const [scheme, token] = (req.get('Authorization') || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    throw new AppError('Authentication required', 401);
  }

  const sessions = await readAll('sessions');
  const session = sessions.find((s) => s.token === token);
  if (!session) throw new AppError('Invalid or expired token', 401);

  const users = await readAll('users');
  const user = users.find((u) => u.id === session.userId);
  if (!user) throw new AppError('Invalid or expired token', 401);

  req.user = toPublicUser(user);
  req.token = token;
  next();
});
