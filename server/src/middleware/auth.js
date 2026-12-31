import jwt from 'jsonwebtoken';
import { Queue } from '../models/index.js';
import { HttpError, handle } from './errors.js';

export function requireAuth(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  try {
    req.userId = jwt.verify(token, process.env.JWT_SECRET).id;
    next();
  } catch {
    next(new HttpError(401, 'Please log in'));
  }
}
export const requireOwner = handle(async (req, res, next) => {
  req.queue = await Queue.findOne({ _id: req.params.id, owner: req.userId });
  if (!req.queue) throw new HttpError(404, 'Queue not found');
  next();
});
