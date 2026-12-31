import { Router } from 'express';
import * as auth from '../controllers/authController.js';
import * as q from '../controllers/queueController.js';
import * as t from '../controllers/ticketController.js';
import { requireAuth, requireOwner } from '../middleware/auth.js';

const r = Router();
const owner = [requireAuth, requireOwner];
r.post('/auth/register', auth.register);
r.post('/auth/login', auth.login);
r.get('/auth/me', requireAuth, auth.me);
r.get('/queues', q.list);
r.get('/queues/mine', requireAuth, q.mine); // must be above /queues/:id
r.get('/queues/:id', q.getOne);
r.post('/queues', requireAuth, q.create);
r.patch('/queues/:id', owner, q.update);
r.post('/queues/:id/tickets', q.join);
r.get('/queues/:id/tickets', owner, q.line);
r.post('/queues/:id/next', owner, q.next);
r.get('/tickets/:id', t.get);
r.patch('/tickets/:id/cancel', t.cancel);
r.patch('/tickets/:id/status', requireAuth, t.setStatus);
export default r;
