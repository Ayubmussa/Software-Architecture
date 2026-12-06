import request from 'supertest';
import { loadConfig } from '../config';
import { adminBearer, bearer, buildHarness, KEY } from './helpers';

type Harness = Awaited<ReturnType<typeof buildHarness>>;
let h: Harness;

beforeEach(async () => { h = await buildHarness(); });
afterEach(async () => { await h.close(); });

describe('start-up and basics', () => {
  it('answers /health without a token', async () => {
    const res = await request(h.app).get('/health').set('X-Request-Id', 'test-request-1');
    expect(res.status).toBe(200);
    expect(res.headers['x-request-id']).toBe('test-request-1');
    expect(res.body).toEqual({ status: 'ok', service: 'api-gateway' });
  });

  it('refuses to start without a JWT secret or internal key', () => {
    expect(() => loadConfig({ INTERNAL_API_KEY: 'x'.repeat(20) })).toThrow(/JWT_SECRET/);
    expect(() => loadConfig({ JWT_SECRET: 'x'.repeat(20) })).toThrow(/INTERNAL_API_KEY/);
    expect(() => loadConfig({ JWT_SECRET: 'short', INTERNAL_API_KEY: 'x'.repeat(20) })).toThrow(/JWT_SECRET/);
  });

  it('only allows the configured browser origins', async () => {
    const ok = await request(h.app).get('/health').set('Origin', 'http://localhost:5173');
    const bad = await request(h.app).get('/health').set('Origin', 'http://evil.example');
    expect(ok.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect(bad.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('sends the internal key to the service it calls', async () => {
    await request(h.app).get('/api/products');
    expect(h.product.calls[0].headers['x-internal-key']).toBe(KEY);
  });

  it('answers 400 for broken JSON and 404 for unknown paths', async () => {
    const bad = await request(h.app).post('/api/auth/login').set('Content-Type', 'application/json').send('{oops');
    expect(bad.status).toBe(400);
    expect((await request(h.app).get('/nope')).status).toBe(404);
  });

  it('turns a dead service into a 502', async () => {
    await h.product.close();
    expect((await request(h.app).get('/api/products')).status).toBe(502);
    h.product.close = async () => undefined;
  });
});

describe('who may call what', () => {
  it.each([
    ['get', '/api/orders'],
    ['get', '/api/auth/admin/users'],
    ['post', '/api/products'],
    ['get', '/api/admin/ops/overview'],
    ['get', '/api/orders/promotions'],
  ])('%s %s is for admins only', async (method, url) => {
    const anon = await (request(h.app) as any)[method](url);
    const customer = await (request(h.app) as any)[method](url).set(bearer());
    expect(anon.status).toBe(401);
    expect(customer.status).toBe(403);
  });

  it('lets an admin through', async () => {
    expect((await request(h.app).get('/api/orders').set(adminBearer())).status).toBe(200);
  });

  it('rejects a token signed with another secret', async () => {
    const forged = require('jsonwebtoken').sign({ sub: 'u1', role: 'admin' }, 'another-secret-another-secret');
    expect((await request(h.app).get('/api/orders').set('Authorization', `Bearer ${forged}`)).status).toBe(401);
  });
});

describe('placing an order', () => {
  beforeEach(() => {
    h.product.answer((c) => {
      if (c.method === 'GET') return { body: { id: 5, price: '20.00', category: 'Home' } };
      return undefined;
    });
    h.order.answer(() => ({ status: 201, body: { id: 11 } }));
  });

  it('takes the buyer from the token and the price from the product service', async () => {
    const res = await request(h.app)
      .post('/api/orders')
      .set(bearer())
      .send({ userId: 999, items: [{ productId: 5, quantity: 2, unitPrice: 0.01, category: 'Free' }], couponCode: 'SAVE10' });
    expect(res.status).toBe(201);
    const sent = h.order.calls.find((c) => c.method === 'POST')!.body;
    expect(sent.userId).toBe(7);
    expect(sent.items).toEqual([{ productId: 5, quantity: 2, unitPrice: '20.00', category: 'Home' }]);
    expect(sent.couponCode).toBe('SAVE10');
    expect(h.product.calls.some((c) => c.url === '/api/products/reserve')).toBe(true);
  });

  it('checks the items before touching stock', async () => {
    for (const items of [[], [{ productId: 5, quantity: 0 }], [{ productId: 5, quantity: 1.5 }], [{ productId: 5, quantity: 100 }], 'x']) {
      const res = await request(h.app).post('/api/orders').set(bearer()).send({ items });
      expect(res.status).toBe(400);
    }
    expect(h.product.calls).toHaveLength(0);
  });

  it('puts the stock back when the order cannot be created', async () => {
    h.order.answer(() => ({ status: 400, body: { message: 'bad coupon' } }));
    const res = await request(h.app).post('/api/orders').set(bearer()).send({ items: [{ productId: 5, quantity: 1 }] });
    expect(res.status).toBe(400);
    expect(h.product.calls.some((c) => c.url === '/api/products/release')).toBe(true);
  });

  it('refuses an unknown product', async () => {
    h.product.answer(() => ({ status: 404, body: { detail: 'Product not found' } }));
    const res = await request(h.app).post('/api/orders').set(bearer()).send({ items: [{ productId: 5, quantity: 1 }] });
    expect(res.status).toBe(400);
  });

  it('needs a signed-in user', async () => {
    expect((await request(h.app).post('/api/orders').send({ items: [{ productId: 5, quantity: 1 }] })).status).toBe(401);
  });
});

describe('reading and paying for an order', () => {
  beforeEach(() => {
    h.order.answer((c) => (c.url === '/api/orders/20' ? { body: { id: 20, userId: 7 } } : { body: { id: 21, userId: 8 } }));
  });

  it('shows an order to its owner and to an admin, and nobody else', async () => {
    expect((await request(h.app).get('/api/orders/20')).status).toBe(401);
    expect((await request(h.app).get('/api/orders/20').set(bearer())).status).toBe(200);
    expect((await request(h.app).get('/api/orders/21').set(bearer())).status).toBe(403);
    expect((await request(h.app).get('/api/orders/21').set(adminBearer())).status).toBe(200);
  });

  it('lists only your own orders', async () => {
    expect((await request(h.app).get('/api/orders/user/7').set(bearer())).status).toBe(200);
    expect((await request(h.app).get('/api/orders/user/8').set(bearer())).status).toBe(403);
  });

  it('lets only admins confirm a payment unless the demo checkout is on', async () => {
    const pay = { paymentReference: 'pay_1', status: 'succeeded' };
    expect((await request(h.app).post('/api/orders/20/payment-webhook').set(bearer()).send(pay)).status).toBe(403);
    expect((await request(h.app).post('/api/orders/20/payment-webhook').set(adminBearer()).send(pay)).status).toBe(200);

    const demo = await buildHarness({ paymentSimulation: true });
    demo.order.answer(() => ({ body: { id: 20, userId: 7 } }));
    expect((await request(demo.app).post('/api/orders/20/payment-webhook').set(bearer()).send(pay)).status).toBe(200);
    demo.order.answer(() => ({ body: { id: 21, userId: 8 } }));
    expect((await request(demo.app).post('/api/orders/21/payment-webhook').set(bearer()).send(pay)).status).toBe(403);
    await demo.close();
  });
});

describe('reviews', () => {
  it('needs a signed-in user to write, change, delete or vote', async () => {
    const body = { rating: 5, comment: 'x' };
    expect((await request(h.app).post('/api/products/5/reviews').send(body)).status).toBe(401);
    expect((await request(h.app).put('/api/products/5/reviews/1').send(body)).status).toBe(401);
    expect((await request(h.app).delete('/api/products/5/reviews/1')).status).toBe(401);
    expect((await request(h.app).post('/api/products/5/reviews/1/helpful')).status).toBe(401);
    expect(h.product.calls).toHaveLength(0);
  });

  it('takes the author from the token and works out "verified purchase" itself', async () => {
    h.order.answer(() => ({
      body: [{ status: 'PAID', paymentStatus: 'SUCCEEDED', items: [{ productId: 5 }] }],
    }));
    h.product.answer(() => ({ status: 201, body: { id: 1 } }));
    await request(h.app)
      .post('/api/products/5/reviews')
      .set(bearer())
      .send({ rating: 4, comment: 'Nice', author_name: 'Someone Else', author_id: 'u99', verified_purchase: false });
    const sent = h.product.calls[0];
    expect(sent.body).toMatchObject({ author_id: 'u1', author_name: 'Sam Lee', rating: 4, verified_purchase: true });
    expect(sent.headers['x-user-id']).toBe('u1');

    await request(h.app).post('/api/products/6/reviews').set(bearer()).send({ rating: 4, verified_purchase: true });
    expect(h.product.calls[1].body.verified_purchase).toBe(false);
  });

  it('passes the signed-in user on when listing, so "you voted" can be shown', async () => {
    await request(h.app).get('/api/products/5/reviews').set(bearer());
    expect(h.product.calls[0].headers['x-user-id']).toBe('u1');
    await request(h.app).get('/api/products/5/reviews');
    expect(h.product.calls[1].headers['x-user-id']).toBeUndefined();
  });

  it('ignores a client-supplied force flag when deleting', async () => {
    await request(h.app).delete('/api/products/5/reviews/1?force=true').set(bearer());
    expect(h.product.calls[0].url).toBe('/api/products/5/reviews/1');
  });
});

describe('admin actions are audited', () => {
  it('records a product delete', async () => {
    await request(h.app).delete('/api/products/5').set(adminBearer());
    await new Promise((r) => setTimeout(r, 50));
    expect(h.user.calls.some((c) => c.url === '/api/auth/admin/audit-logs' && c.body.action === 'admin.product.delete')).toBe(true);
  });
});

describe('sign-in limits', () => {
  it('slows down repeated sign-in attempts', async () => {
    const limited = await buildHarness({ authRateLimit: 3 });
    const codes: number[] = [];
    for (let i = 0; i < 5; i++) codes.push((await request(limited.app).post('/api/auth/login').send({})).status);
    expect(codes.slice(-1)[0]).toBe(429);
    await limited.close();
  });
});
