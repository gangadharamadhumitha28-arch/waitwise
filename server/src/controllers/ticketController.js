import { Queue, Ticket } from '../models/index.js';
import * as v from '../validators/index.js';
import * as s from '../services/queueService.js';
import { HttpError, handle } from '../middleware/errors.js';

async function findWithKey(req) {
  const ticket = await Ticket.findById(req.params.id);
  if (!ticket || ticket.accessKeyHash !== s.hashKey(req.get('x-ticket-key') || '')) throw new HttpError(404, 'Ticket not found');
  return ticket;
}
export const get = handle(async (req, res) => res.json(await s.ticketView(await findWithKey(req))));
export const cancel = handle(async (req, res) => {
  const ticket = await findWithKey(req);
  const updated = await Ticket.findOneAndUpdate({ _id: ticket._id, status: 'waiting' }, { status: 'cancelled' }, { new: true });
  if (!updated) throw new HttpError(409, 'Only a waiting ticket can be cancelled');
  res.json(await s.ticketView(updated));
});
export const setStatus = handle(async (req, res) => {
  const { status } = v.ticketStatus.parse(req.body);
  const ticket = await Ticket.findById(req.params.id);
  if (!ticket || !(await Queue.exists({ _id: ticket.queue, owner: req.userId }))) throw new HttpError(404, 'Ticket not found');
  const updated = await Ticket.findOneAndUpdate({ _id: ticket._id, status: 'serving' }, { status }, { new: true });
  if (!updated) throw new HttpError(409, 'This ticket is not being served');
  res.json({ status: updated.status });
});
