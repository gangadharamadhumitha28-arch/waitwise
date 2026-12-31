import 'dotenv/config';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { app } from '../src/app.js';
import { Ticket, User } from '../src/models/index.js';
import { crowdLevel } from '../src/services/queueService.js';

const uri = process.env.MONGODB_URI_TEST;
before(async () => {
  assert.ok(uri && uri !== process.env.MONGODB_URI, 'Use a separate test database');
  await mongoose.connect(uri);
  await mongoose.connection.dropDatabase();
  await Promise.all([Ticket.init(), User.init()]);
});
after(() => mongoose.disconnect());

test('crowd level limits', () => {
  assert.deepEqual([4, 5, 10, 11].map(crowdLevel), ['Low', 'Medium', 'Medium', 'High']);
});

test('queue workflow and access control', async () => {
  const signup = async (email) => (await request(app).post('/api/auth/register').send({ name: 'Staff', email, password: 'password123' }).expect(201)).body.token;
  const a = `Bearer ${await signup('a@test.com')}`;
  const b = `Bearer ${await signup('b@test.com')}`;
  await request(app).post('/api/queues').send({}).expect(401);
  await request(app).post('/api/queues').set('Authorization', a).send({ name: 'x' }).expect(400);
  const { body: queue } = await request(app).post('/api/queues').set('Authorization', a).send({ name: 'Clinic', location: 'Main road', avgServiceMinutes: 5 }).expect(201);
  const join = async (customerName) => (await request(app).post(`/api/queues/${queue.id}/tickets`).send({ customerName }).expect(201)).body;
  await join('Asha');
  const second = await join('Ravi');
  const view = () => request(app).get(`/api/tickets/${second.id}`).set('x-ticket-key', second.key).expect(200);
  assert.equal((await view()).body.estimatedMinutes, 5);
  await request(app).get(`/api/tickets/${second.id}`).expect(404);
  await request(app).post(`/api/queues/${queue.id}/next`).set('Authorization', b).expect(404);
  await request(app).post(`/api/queues/${queue.id}/next`).set('Authorization', a).expect(200);
  await request(app).post(`/api/queues/${queue.id}/next`).set('Authorization', a).expect(200);
  assert.equal((await view()).body.status, 'serving');
});
