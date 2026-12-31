import { z } from 'zod';
const text = (max) => z.string().trim().min(2).max(max);

export const register = z.object({ name: text(50), email: z.string().trim().toLowerCase().email(), password: z.string().min(8).max(72) });
export const login = register.pick({ email: true, password: true });
export const queueCreate = z.object({ name: text(60), location: text(100), avgServiceMinutes: z.number().int().min(1).max(120) });
export const queueUpdate = queueCreate.extend({ isOpen: z.boolean() }).partial();
export const join = z.object({ customerName: text(50) });
export const ticketStatus = z.object({ status: z.enum(['done', 'skipped']) });
