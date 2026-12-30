const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const connectDB = require('../src/config/db');

// Uses TEST_MONGODB_URI if set, otherwise starts a temporary in-memory MongoDB
let memoryServer;
let token;
let otherToken;
let incidentId;

const as = (jwtToken) => ({ Authorization: `Bearer ${jwtToken}` });
const incident = { title: 'API returns 500', description: 'Checkout fails', severity: 'high' };

async function register(email) {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Test User', email, password: 'password123' });
  return res.body.token;
}

beforeAll(async () => {
  process.env.JWT_SECRET = 'test-secret';
  let uri = process.env.TEST_MONGODB_URI;
  if (!uri) {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
  }
  await connectDB(uri);
  await mongoose.connection.dropDatabase();
  await mongoose.model('User').init(); // make sure the unique index exists
  token = await register('a@example.com');
  otherToken = await register('b@example.com');
}, 180000);

afterAll(async () => {
  await mongoose.disconnect();
  await memoryServer?.stop();
});

describe('auth', () => {
  test('rejects a duplicate email', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Again', email: 'A@example.com', password: 'password123' });
    expect(res.status).toBe(409);
  });

  test('rejects a wrong password and an injection attempt', async () => {
    const wrong = await request(app)
      .post('/api/auth/login')
      .send({ email: 'a@example.com', password: 'wrong-password' });
    const injected = await request(app)
      .post('/api/auth/login')
      .send({ email: { $ne: null }, password: 'password123' });
    expect(wrong.status).toBe(401);
    expect(injected.status).toBe(400);
  });

  test('requires a token', async () => {
    expect((await request(app).get('/api/incidents')).status).toBe(401);
  });
});

describe('incidents', () => {
  test('validates input', async () => {
    const res = await request(app)
      .post('/api/incidents')
      .set(as(token))
      .send({ ...incident, severity: 'urgent' });
    expect(res.status).toBe(400);
  });

  test('creates and lists an incident', async () => {
    const created = await request(app).post('/api/incidents').set(as(token)).send(incident);
    expect(created.status).toBe(201);
    expect(created.body.status).toBe('open');
    incidentId = created.body._id;

    const list = await request(app).get('/api/incidents?severity=high').set(as(token));
    expect(list.body.total).toBe(1);
  });

  test('enforces the status workflow', async () => {
    const move = (status) =>
      request(app).patch(`/api/incidents/${incidentId}/status`).set(as(token)).send({ status });

    expect((await move('resolved')).status).toBe(409);
    expect((await move('investigating')).status).toBe(200);
    const resolved = await move('resolved');
    expect(resolved.body.resolvedAt).toBeTruthy();
    expect(resolved.body.updates).toHaveLength(2);
    expect((await move('investigating')).body.resolvedAt).toBeNull();
  });

  test('edits, comments and reports stats', async () => {
    const url = `/api/incidents/${incidentId}`;
    const edited = await request(app).patch(url).set(as(token)).send({ severity: 'critical' });
    expect(edited.body.title).toBe(incident.title);

    const commented = await request(app)
      .post(`${url}/updates`)
      .set(as(token))
      .send({ message: 'Rolling back' });
    expect(commented.status).toBe(201);

    const stats = await request(app).get('/api/incidents/stats').set(as(token));
    expect(stats.body.activeBySeverity.critical).toBe(1);
  });

  test('handles bad ids', async () => {
    const bad = await request(app).get('/api/incidents/abc').set(as(token));
    const missing = await request(app)
      .get(`/api/incidents/${new mongoose.Types.ObjectId()}`)
      .set(as(token));
    expect(bad.status).toBe(400);
    expect(missing.status).toBe(404);
  });

  test('only the reporter can delete', async () => {
    const url = `/api/incidents/${incidentId}`;
    expect((await request(app).delete(url).set(as(otherToken))).status).toBe(403);
    expect((await request(app).delete(url).set(as(token))).status).toBe(204);
  });
});
