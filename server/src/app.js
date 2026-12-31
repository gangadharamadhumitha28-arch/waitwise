import express from 'express';
import routes from './routes/index.js';
import { errorHandler, HttpError } from './middleware/errors.js';

export const app = express();
app.use(express.json({ limit: '10kb' }));
app.use('/api', routes);
app.use((req, res, next) => next(new HttpError(404, 'Route not found')));
app.use(errorHandler);
