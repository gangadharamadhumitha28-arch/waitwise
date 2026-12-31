import { Queue, Ticket } from '../models/index.js';
import * as v from '../validators/index.js';
import * as s from '../services/queueService.js';
import { HttpError, handle } from '../middleware/errors.js';

const describeAll = async (filter) => Promise.all((await Queue.find(filter).sort('name')).map(s.describeQueue));

export const list = handle(async (req, res) => res.json(await describeAll({})));
export const mine = handle(async (req, res) => res.json(await describeAll({ owner: req.userId })));
export const getOne = handle(async (req, res) => {
  const queue = await Queue.findById(req.params.id);
  if (!queue) throw new HttpError(404, 'Queue not found');
  res.json(await s.describeQueue(queue));
});
export const create = handle(async (req, res) => {
  const queue = await Queue.create({ ...v.queueCreate.parse(req.body), owner: req.userId });
  res.status(201).json(await s.describeQueue(queue));
});
export const update = handle(async (req, res) => {
  Object.assign(req.queue, v.queueUpdate.parse(req.body));
  await req.queue.save();
  res.json(await s.describeQueue(req.queue));
});
export const join = handle(async (req, res) => {
  const { customerName } = v.join.parse(req.body);
  res.status(201).json(await s.joinQueue(req.params.id, customerName));
});
export const line = handle(async (req, res) => {
  res.json(await Ticket.find({ queue: req.queue._id, status: { $in: ['waiting', 'serving'] } }).sort('tokenNumber').select('tokenNumber customerName status'));
});
export const next = handle(async (req, res) => {
  const ticket = await s.callNext(req.queue._id);
  res.json({ tokenNumber: ticket?.tokenNumber ?? null });
});
