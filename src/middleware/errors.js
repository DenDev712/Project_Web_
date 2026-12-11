import { AppError } from '../errors.js';

// Lets async route handlers pass errors to the error middleware
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export function notFound(req, res, next) {
  next(new AppError('Not found', 404));
}

export function errorHandler(err, req, res, next) {
  const status = err instanceof AppError ? err.status : 500;
  res.status(status).json({ error: err.message || 'Internal Server Error' });
}
