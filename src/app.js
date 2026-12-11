import express from 'express';
import { logger } from './middleware/logger.js';
import { notFound, errorHandler } from './middleware/errors.js';
import studentsRouter from './routes/students.js';

const app = express();

app.use(express.json());
app.use(logger);
app.use(express.static('public'));

app.use('/api/students', studentsRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
