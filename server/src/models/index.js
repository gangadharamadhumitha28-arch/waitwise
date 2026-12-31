import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const ref = (name) => ({ type: Schema.Types.ObjectId, ref: name, required: true });

export const User = model('User', new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
}, { timestamps: true }));

export const Queue = model('Queue', new Schema({
  owner: ref('User'),
  name: { type: String, required: true },
  location: { type: String, required: true },
  avgServiceMinutes: { type: Number, required: true },
  isOpen: { type: Boolean, default: true },
  lastTokenNumber: { type: Number, default: 0 },
}, { timestamps: true }));

const ticketSchema = new Schema({
  queue: ref('Queue'),
  tokenNumber: { type: Number, required: true },
  customerName: { type: String, required: true },
  accessKeyHash: { type: String, required: true },
  status: { type: String, enum: ['waiting', 'serving', 'done', 'skipped', 'cancelled'], default: 'waiting' },
}, { timestamps: true });
// Only one person per queue can be "serving", even if two clicks arrive together.
ticketSchema.index({ queue: 1 }, { unique: true, partialFilterExpression: { status: 'serving' } });
export const Ticket = model('Ticket', ticketSchema);
