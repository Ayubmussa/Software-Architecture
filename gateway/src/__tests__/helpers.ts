import express from 'express';
import http from 'http';
import { AddressInfo } from 'net';
import jwt from 'jsonwebtoken';
import { Express } from 'express';
import { createApp } from '../app';
import { Config } from '../config';

export const SECRET = 'test-secret-test-secret-test-secret';
export const KEY = 'test-internal-key-123';

export type Call = { method: string; url: string; headers: http.IncomingHttpHeaders; body: any };
export type Handler = (call: Call) => { status?: number; body?: any } | undefined;

/** A stand-in for one service: records every call and answers with whatever the test says. */
export async function stubService() {
  const calls: Call[] = [];
  let handler: Handler = () => undefined;
  const app = express();
  app.use(express.json());
  app.use((req, res) => {
    const call = { method: req.method, url: req.originalUrl, headers: req.headers, body: req.body };
    calls.push(call);
    const out = handler(call) ?? { status: 200, body: {} };
    res.status(out.status ?? 200).json(out.body ?? {});
  });
  const server = await new Promise<http.Server>((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    calls,
    answer: (h: Handler) => { handler = h; },
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

export type Stub = Awaited<ReturnType<typeof stubService>>;

export async function buildHarness(overrides: Partial<Config> = {}) {
  const user = await stubService();
  const product = await stubService();
  const order = await stubService();
  const cfg: Config = {
    port: 0,
    jwtSecret: SECRET,
    internalKey: KEY,
    userServiceUrl: user.url,
    productServiceUrl: product.url,
    orderServiceUrl: order.url,
    corsOrigins: ['http://localhost:5173'],
    paymentSimulation: false,
    authRateLimit: 1000,
    ...overrides,
  };
  const app: Express = createApp(cfg);
  return { app, user, product, order, close: () => Promise.all([user.close(), product.close(), order.close()]) };
}

export function tokenFor(claims: Record<string, unknown> = {}): string {
  return jwt.sign(
    { sub: 'u1', email: 'sam@example.com', name: 'Sam Lee', role: 'customer', orderUserId: 7, ...claims },
    SECRET,
    { expiresIn: '5m' }
  );
}

export const bearer = (claims?: Record<string, unknown>) => ({ Authorization: `Bearer ${tokenFor(claims)}` });
export const adminBearer = () => bearer({ sub: 'a1', role: 'admin', orderUserId: 1 });
