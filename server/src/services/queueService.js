import crypto from 'node:crypto';
import { Queue, Ticket } from '../models/index.js';
import { HttpError } from '../middleware/errors.js';

export const hashKey = (key) => crypto.createHash('sha256').update(key).digest('hex');
export const crowdLevel = (waiting) => (waiting > 10 ? 'High' : waiting > 4 ? 'Medium' : 'Low');

export async function describeQueue(q) {
  const waiting = await Ticket.countDocuments({ queue: q._id, status: 'waiting' });
  return { id: q._id, name: q.name, location: q.location, avgServiceMinutes: q.avgServiceMinutes, isOpen: q.isOpen, waiting, crowd: crowdLevel(waiting) };
}

export async function joinQueue(queueId, customerName) {
  const queue = await Queue.findOneAndUpdate({ _id: queueId, isOpen: true }, { $inc: { lastTokenNumber: 1 } }, { new: true });
  if (!queue) throw new HttpError(409, 'This queue is closed or does not exist');
  const key = crypto.randomBytes(24).toString('hex');
  const ticket = await Ticket.create({ queue: queue._id, tokenNumber: queue.lastTokenNumber, customerName, accessKeyHash: hashKey(key) });
  return { id: ticket._id, tokenNumber: ticket.tokenNumber, key };
}

export async function ticketView(ticket) {
  const queue = await Queue.findById(ticket.queue);
  let ahead = 0;
  if (ticket.status === 'waiting') {
    ahead = await Ticket.countDocuments({ queue: queue._id, $or: [{ status: 'serving' }, { status: 'waiting', tokenNumber: { $lt: ticket.tokenNumber } }] });
  }
  return { id: ticket._id, tokenNumber: ticket.tokenNumber, customerName: ticket.customerName, status: ticket.status,
    queueName: queue.name, ahead, estimatedMinutes: ahead * queue.avgServiceMinutes };
}

export async function callNext(queueId) {
  await Ticket.updateOne({ queue: queueId, status: 'serving' }, { status: 'done' });
  return Ticket.findOneAndUpdate({ queue: queueId, status: 'waiting' }, { status: 'serving' }, { sort: { tokenNumber: 1 }, new: true });
}
