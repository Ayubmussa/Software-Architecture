import { Router, RequestHandler } from 'express';
import { requireAdmin } from '../auth.middleware';
import { Upstreams, bearer, handle, param, positiveInt, sendUpstream } from '../upstream';

const OBJECT_ID = /^[a-f0-9]{24}$/i;

export function authRoutes(up: Upstreams, requireAuth: RequestHandler, authLimiter: RequestHandler): Router {
  const r = Router();

  r.post('/register', authLimiter, handle(async (req, res) => {
    sendUpstream(res, await up.user.post('/api/auth/register', req.body));
  }));

  r.post('/login', authLimiter, handle(async (req, res) => {
    sendUpstream(res, await up.user.post('/api/auth/login', req.body));
  }));

  r.get('/me', requireAuth, handle(async (req, res) => {
    sendUpstream(res, await up.user.get('/api/auth/me', { headers: bearer(req) }));
  }));

  r.patch('/me', requireAuth, handle(async (req, res) => {
    sendUpstream(res, await up.user.patch('/api/auth/me', req.body, { headers: bearer(req) }));
  }));

  r.get('/wishlist', requireAuth, handle(async (req, res) => {
    sendUpstream(res, await up.user.get('/api/auth/wishlist', { headers: bearer(req) }));
  }));

  r.post('/wishlist/:productId', requireAuth, handle(async (req, res) => {
    const id = positiveInt(param(req, 'productId'));
    if (!id) { res.status(400).json({ message: 'Invalid productId' }); return; }
    sendUpstream(res, await up.user.post(`/api/auth/wishlist/${id}`, undefined, { headers: bearer(req) }));
  }));

  r.delete('/wishlist/:productId', requireAuth, handle(async (req, res) => {
    const id = positiveInt(param(req, 'productId'));
    if (!id) { res.status(400).json({ message: 'Invalid productId' }); return; }
    sendUpstream(res, await up.user.delete(`/api/auth/wishlist/${id}`, { headers: bearer(req) }));
  }));

  // Everything below is for admins.
  r.use('/admin', requireAuth, requireAdmin);

  r.get('/admin/users', handle(async (req, res) => {
    sendUpstream(res, await up.user.get('/api/auth/admin/users', { params: req.query, headers: bearer(req) }));
  }));

  r.patch('/admin/users/:id', handle(async (req, res) => {
    if (!OBJECT_ID.test(param(req, 'id'))) { res.status(400).json({ message: 'Invalid user id' }); return; }
    sendUpstream(res, await up.user.patch(`/api/auth/admin/users/${param(req, 'id')}`, req.body, { headers: bearer(req) }));
  }));

  r.delete('/admin/users/:id', handle(async (req, res) => {
    if (!OBJECT_ID.test(param(req, 'id'))) { res.status(400).json({ message: 'Invalid user id' }); return; }
    sendUpstream(res, await up.user.delete(`/api/auth/admin/users/${param(req, 'id')}`, { headers: bearer(req) }));
  }));

  r.get('/admin/audit-logs', handle(async (req, res) => {
    sendUpstream(res, await up.user.get('/api/auth/admin/audit-logs', { params: req.query, headers: bearer(req) }));
  }));

  r.get('/admin/analytics/orders', handle(async (req, res) => {
    sendUpstream(res, await up.user.get('/api/auth/admin/analytics/orders', { params: req.query, headers: bearer(req) }));
  }));

  return r;
}
