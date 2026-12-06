process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-test-secret-test-secret';
process.env.INTERNAL_API_KEY = 'test-internal-key';

const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const request = require('supertest');
const app = require('../index');
const User = require('../models/user.model');

const KEY = { 'X-Internal-Key': 'test-internal-key' };
const api = (method, url) => request(app)[method](url).set(KEY);
const person = { name: 'Sam Lee', email: 'sam@example.com', password: 'correct horse' };

beforeAll(() => mongoose.connect(process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/user-service-test'));
beforeEach(async () => {
  await mongoose.connection.dropDatabase();
  await User.syncIndexes();
});
afterAll(() => mongoose.disconnect());

describe('internal key', () => {
  it('refuses calls without the key or with a wrong one', async () => {
    expect((await request(app).post('/api/auth/login').send({})).status).toBe(401);
    expect((await request(app).post('/api/auth/login').set('X-Internal-Key', 'guess').send({})).status).toBe(401);
    expect((await api('post', '/api/auth/login').send({})).status).toBe(400);
  });
});

describe('register', () => {
  it('creates a customer, ignores a requested role, and never returns the hash', async () => {
    const res = await api('post', '/api/auth/register').send({ ...person, role: 'admin' });
    expect(res.status).toBe(201);
    expect(res.body.role).toBe('customer');
    expect(res.body.passwordHash).toBeUndefined();
  });

  it('treats email case and spaces as the same address', async () => {
    await api('post', '/api/auth/register').send(person);
    const again = await api('post', '/api/auth/register').send({ ...person, email: '  SAM@Example.com ' });
    expect(again.status).toBe(409);
    const login = await api('post', '/api/auth/login').send({ email: 'Sam@Example.com', password: person.password });
    expect(login.status).toBe(200);
  });

  it('checks the email and the password length', async () => {
    expect((await api('post', '/api/auth/register').send({ ...person, email: 'nope' })).status).toBe(400);
    expect((await api('post', '/api/auth/register').send({ ...person, password: 'short' })).status).toBe(400);
    expect((await api('post', '/api/auth/register').send({ ...person, password: 'x'.repeat(73) })).status).toBe(400);
  });

  it('gives every new customer a different order number, even when sign-ups overlap', async () => {
    const results = await Promise.all(
      [1, 2, 3, 4, 5].map((n) => api('post', '/api/auth/register').send({ ...person, email: `u${n}@example.com` }))
    );
    const ids = results.map((r) => r.body.orderUserId);
    expect(results.every((r) => r.status === 201)).toBe(true);
    expect(new Set(ids).size).toBe(5);
  });
});

describe('login', () => {
  beforeEach(() => api('post', '/api/auth/register').send(person));

  it('returns a token carrying id, name, role and order number', async () => {
    const res = await api('post', '/api/auth/login').send({ email: person.email, password: person.password });
    expect(res.status).toBe(200);
    const claims = jwt.verify(res.body.token, process.env.JWT_SECRET);
    expect(claims).toMatchObject({ email: person.email, name: person.name, role: 'customer' });
    expect(claims.orderUserId).toBe(res.body.user.orderUserId);
  });

  it('gives the same answer for a wrong password and an unknown email', async () => {
    const wrong = await api('post', '/api/auth/login').send({ email: person.email, password: 'wrong-password' });
    const unknown = await api('post', '/api/auth/login').send({ email: 'who@example.com', password: 'wrong-password' });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body).toEqual(unknown.body);
  });

  it('refuses a deactivated account', async () => {
    await User.updateOne({ email: person.email }, { isActive: false });
    const res = await api('post', '/api/auth/login').send({ email: person.email, password: person.password });
    expect(res.status).toBe(403);
  });
});

describe('admin routes', () => {
  async function tokenFor(email, role) {
    await api('post', '/api/auth/register').send({ ...person, email });
    if (role === 'admin') await User.updateOne({ email }, { role });
    const res = await api('post', '/api/auth/login').send({ email, password: person.password });
    return res.body.token;
  }

  it('keeps customers out and lets admins in', async () => {
    const customer = await tokenFor('c@example.com', 'customer');
    const admin = await tokenFor('a@example.com', 'admin');
    expect((await api('get', '/api/auth/admin/users').set('Authorization', `Bearer ${customer}`)).status).toBe(403);
    expect((await api('get', '/api/auth/admin/users').set('Authorization', `Bearer ${admin}`)).status).toBe(200);
  });

  it('treats a search for ".*" as plain text, not a pattern', async () => {
    const admin = await tokenFor('a@example.com', 'admin');
    const res = await api('get', '/api/auth/admin/users?q=.*').set('Authorization', `Bearer ${admin}`);
    expect(res.body).toHaveLength(0);
  });

  it('stops an admin from demoting or deactivating themself', async () => {
    const admin = await tokenFor('a@example.com', 'admin');
    const me = await User.findOne({ email: 'a@example.com' });
    const res = await api('patch', `/api/auth/admin/users/${me.id}`).set('Authorization', `Bearer ${admin}`).send({ role: 'customer' });
    expect(res.status).toBe(400);
  });
});
