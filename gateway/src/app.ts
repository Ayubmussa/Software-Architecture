import express, { Express, NextFunction, Request, Response } from 'express';
import axios from 'axios';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { randomUUID } from 'crypto';
import { Config } from './config';
import { optionalAuth, requireAdmin, requireAuth } from './auth.middleware';
import { Upstreams, createUpstreams, handle, requestContext } from './upstream';
import { authRoutes } from './routes/auth.routes';
import { productRoutes } from './routes/product.routes';
import { orderRoutes } from './routes/order.routes';

export function createApp(cfg: Config, up: Upstreams = createUpstreams(cfg)): Express {
  const app = express();
  const auth = requireAuth(cfg.jwtSecret);
  const maybeAuth = optionalAuth(cfg.jwtSecret);

  app.use((req: Request, res: Response, next: NextFunction) => {
    const incoming = req.header('x-request-id');
    const requestId = incoming && incoming.trim() ? incoming.trim().slice(0, 128) : randomUUID();
    req.headers['x-request-id'] = requestId;
    res.setHeader('X-Request-Id', requestId);
    requestContext.run({ requestId }, next);
  });

  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan((tokens, req, res) => JSON.stringify({
      service: 'api-gateway',
      requestId: req.headers['x-request-id'],
      method: tokens.method(req, res),
      url: tokens.url(req, res),
      status: Number(tokens.status(req, res)),
      responseTimeMs: Number(tokens['response-time'](req, res)),
    })));
  }

  app.use(helmet());
  app.use(cors({ origin: cfg.corsOrigins, exposedHeaders: ['X-Total-Count', 'X-Request-Id'] }));
  app.use(rateLimit({ windowMs: 60_000, limit: 200, message: { message: 'Too many requests, please try again later.' } }));
  app.use(express.json({ limit: '100kb' }));

  const authLimiter = rateLimit({
    windowMs: 15 * 60_000,
    limit: cfg.authRateLimit,
    message: { message: 'Too many sign-in attempts, please try again later.' },
  });

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'api-gateway' });
  });

  app.use('/api/auth', authRoutes(up, auth, authLimiter));
  app.use('/api/products', productRoutes(up, auth, maybeAuth));
  app.use('/api/orders', orderRoutes(up, cfg, auth));

  app.get('/api/admin/ops/overview', auth, requireAdmin, handle(async (_req, res) => {
    const checks = await Promise.allSettled([up.user.get('/health'), up.product.get('/health'), up.order.get('/health')]);
    const state = (i: number) => (checks[i].status === 'fulfilled' ? 'up' : 'down');
    res.json({
      gateway: 'up',
      services: { user: state(0), product: state(1), order: state(2) },
      generatedAt: new Date().toISOString(),
    });
  }));

  app.use((_req, res) => {
    res.status(404).json({ message: 'Not found' });
  });

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    if (err?.type === 'entity.parse.failed') {
      res.status(400).json({ message: 'Request body is not valid JSON' });
    } else if (err?.type === 'entity.too.large') {
      res.status(413).json({ message: 'Request body is too large' });
    } else if (axios.isAxiosError(err) && err.response && err.response.status < 500) {
      // A rule the service enforced (not found, out of stock, ...): the caller should see it.
      res.status(err.response.status);
      if (err.response.data === '' || err.response.data == null) res.end();
      else res.json(err.response.data);
    } else if (axios.isAxiosError(err)) {
      console.error('upstream error:', err.config?.url, err.message);
      res.status(502).json({ message: 'A service behind the gateway is not responding' });
    } else {
      console.error(err);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  return app;
}
