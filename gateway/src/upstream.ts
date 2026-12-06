import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { AsyncLocalStorage } from 'async_hooks';
import { NextFunction, Request, RequestHandler, Response } from 'express';
import { Config } from './config';
import { AuthRequest, JwtPayload } from './auth.middleware';

export const requestContext = new AsyncLocalStorage<{ requestId: string }>();

export interface Upstreams {
  user: AxiosInstance;
  product: AxiosInstance;
  order: AxiosInstance;
}

/** One client per service. Each one proves it is the gateway and passes the request id along. */
export function createUpstreams(cfg: Config): Upstreams {
  const make = (baseURL: string): AxiosInstance => {
    const client = axios.create({ baseURL, timeout: 10_000, headers: { 'X-Internal-Key': cfg.internalKey } });
    client.interceptors.request.use((config) => {
      const requestId = requestContext.getStore()?.requestId;
      if (requestId) config.headers.set('X-Request-Id', requestId);
      return config;
    });
    return client;
  };
  return {
    user: make(cfg.userServiceUrl),
    product: make(cfg.productServiceUrl),
    order: make(cfg.orderServiceUrl),
  };
}

/** Who the request is for. The services trust these only because the internal key came with them. */
export function identityHeaders(user?: JwtPayload): Record<string, string> {
  return user ? { 'X-User-Id': String(user.sub), 'X-User-Role': String(user.role) } : {};
}

/** The user-service checks the token itself, so it gets the caller's Authorization header. */
export function bearer(req: Request): Record<string, string> {
  return req.headers.authorization ? { Authorization: req.headers.authorization } : {};
}

export function sendUpstream(res: Response, upstream: AxiosResponse): void {
  const total = upstream.headers?.['x-total-count'];
  if (total != null) res.setHeader('X-Total-Count', String(total));
  res.status(upstream.status);
  if (upstream.status === 204 || upstream.data === '' || upstream.data == null) res.end();
  else res.json(upstream.data);
}

/** Wraps an async route so any failure reaches the error handler. */
export function handle(fn: (req: AuthRequest, res: Response) => Promise<void>): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req as AuthRequest, res).catch(next);
  };
}

/** Fire and forget: records an admin action in the user-service audit log. */
export function audit(
  up: Upstreams,
  req: Request,
  action: string,
  target: string,
  details: Record<string, unknown> = {}
): void {
  up.user
    .post('/api/auth/admin/audit-logs', { action, target, details }, { headers: bearer(req) })
    .catch((err: Error) => console.warn('audit log failed:', err.message));
}

export function positiveInt(value: unknown): number | null {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export function param(req: Request, name: string): string {
  return String(req.params[name]);
}
