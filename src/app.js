import express from 'express';
import { logger } from './middleware/logger.js';
import { requireAuth } from './middleware/auth.js';
import { notFound, errorHandler } from './middleware/errors.js';
import authRouter from './routes/auth.js';
import usersRouter from './routes/users.js';
import postsRouter from './routes/posts.js';
import savesRouter from './routes/saves.js';
import messagesRouter from './routes/messages.js';

const app = express();

app.use(express.json());
app.use(logger);
app.use(express.static('public'));

app.use('/api/auth', authRouter);
app.use('/api/users', usersRouter);
app.use('/api/posts', postsRouter);
app.use('/api/saves', requireAuth, savesRouter);       // login required
app.use('/api/messages', requireAuth, messagesRouter); // login required

app.use(notFound);
app.use(errorHandler);

export default app;
