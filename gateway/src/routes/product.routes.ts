import { Router, RequestHandler } from 'express';
import { requireAdmin } from '../auth.middleware';
import { Upstreams, audit, handle, identityHeaders, param, positiveInt, sendUpstream } from '../upstream';

/** A review is "verified" when the author has a paid, not-cancelled order that includes the product. */
async function hasPurchased(up: Upstreams, orderUserId: number | undefined, productId: number): Promise<boolean> {
  if (orderUserId == null) return false;
  try {
    const { data } = await up.order.get(`/api/orders/user/${orderUserId}`);
    return (data as any[]).some(
      (order) =>
        order.paymentStatus === 'SUCCEEDED' &&
        order.status !== 'CANCELLED' &&
        order.items?.some((item: any) => item.productId === productId)
    );
  } catch {
    return false;
  }
}

export function productRoutes(
  up: Upstreams,
  requireAuth: RequestHandler,
  optionalAuth: RequestHandler
): Router {
  const r = Router();
  const admin = [requireAuth, requireAdmin];

  // Catalogue (public)
  r.get('/categories', handle(async (_req, res) => sendUpstream(res, await up.product.get('/api/products/categories'))));
  r.get('/recommendations', handle(async (req, res) => {
    sendUpstream(res, await up.product.get('/api/products/recommendations', { params: req.query }));
  }));
  r.get('/', handle(async (req, res) => {
    sendUpstream(res, await up.product.get('/api/products', { params: req.query }));
  }));

  // Review moderation (admin). These must come before the "/:id" routes.
  r.get('/reviews', ...admin, handle(async (req, res) => {
    sendUpstream(res, await up.product.get('/api/products/reviews', { params: req.query }));
  }));
  r.delete('/reviews/:reviewId', ...admin, handle(async (req, res) => {
    const reviewId = positiveInt(param(req, 'reviewId'));
    if (!reviewId) { res.status(400).json({ message: 'Invalid review id' }); return; }
    const upstream = await up.product.delete(`/api/products/reviews/${reviewId}`);
    audit(up, req, 'admin.review.delete', `review:${reviewId}`);
    sendUpstream(res, upstream);
  }));

  // Products (admin writes)
  r.post('/', ...admin, handle(async (req, res) => {
    const upstream = await up.product.post('/api/products', req.body);
    audit(up, req, 'admin.product.create', `product:${upstream.data?.id ?? 'new'}`, {
      name: req.body?.name,
      category: req.body?.category,
    });
    sendUpstream(res, upstream);
  }));

  r.get('/:id', handle(async (req, res) => {
    const id = positiveInt(param(req, 'id'));
    if (!id) { res.status(400).json({ message: 'Invalid product id' }); return; }
    sendUpstream(res, await up.product.get(`/api/products/${id}`));
  }));

  r.put('/:id', ...admin, handle(async (req, res) => {
    const id = positiveInt(param(req, 'id'));
    if (!id) { res.status(400).json({ message: 'Invalid product id' }); return; }
    const upstream = await up.product.put(`/api/products/${id}`, req.body);
    audit(up, req, 'admin.product.update', `product:${id}`, { fields: Object.keys(req.body || {}) });
    sendUpstream(res, upstream);
  }));

  r.delete('/:id', ...admin, handle(async (req, res) => {
    const id = positiveInt(param(req, 'id'));
    if (!id) { res.status(400).json({ message: 'Invalid product id' }); return; }
    const upstream = await up.product.delete(`/api/products/${id}`);
    audit(up, req, 'admin.product.delete', `product:${id}`);
    sendUpstream(res, upstream);
  }));

  // Reviews
  r.get('/:id/reviews/meta', handle(async (req, res) => {
    const id = positiveInt(param(req, 'id'));
    if (!id) { res.status(400).json({ message: 'Invalid product id' }); return; }
    sendUpstream(res, await up.product.get(`/api/products/${id}/reviews/meta`));
  }));

  r.get('/:id/reviews', optionalAuth, handle(async (req, res) => {
    const id = positiveInt(param(req, 'id'));
    if (!id) { res.status(400).json({ message: 'Invalid product id' }); return; }
    sendUpstream(res, await up.product.get(`/api/products/${id}/reviews`, {
      params: req.query,
      headers: identityHeaders(req.user),
    }));
  }));

  r.post('/:id/reviews', requireAuth, handle(async (req, res) => {
    const id = positiveInt(param(req, 'id'));
    if (!id) { res.status(400).json({ message: 'Invalid product id' }); return; }
    const user = req.user!;
    // The author and the "verified purchase" badge come from the token and the order history, never the request body.
    const review = {
      author_id: String(user.sub),
      author_name: user.name || user.email.split('@')[0],
      rating: req.body?.rating,
      comment: req.body?.comment,
      verified_purchase: await hasPurchased(up, user.orderUserId, id),
    };
    sendUpstream(res, await up.product.post(`/api/products/${id}/reviews`, review, { headers: identityHeaders(user) }));
  }));

  r.put('/:id/reviews/:reviewId', requireAuth, handle(async (req, res) => {
    const id = positiveInt(param(req, 'id'));
    const reviewId = positiveInt(param(req, 'reviewId'));
    if (!id || !reviewId) { res.status(400).json({ message: 'Invalid id' }); return; }
    const body = { rating: req.body?.rating, comment: req.body?.comment };
    sendUpstream(res, await up.product.put(`/api/products/${id}/reviews/${reviewId}`, body, {
      headers: identityHeaders(req.user),
    }));
  }));

  r.delete('/:id/reviews/:reviewId', requireAuth, handle(async (req, res) => {
    const id = positiveInt(param(req, 'id'));
    const reviewId = positiveInt(param(req, 'reviewId'));
    if (!id || !reviewId) { res.status(400).json({ message: 'Invalid id' }); return; }
    sendUpstream(res, await up.product.delete(`/api/products/${id}/reviews/${reviewId}`, {
      headers: identityHeaders(req.user),
    }));
  }));

  r.post('/:id/reviews/:reviewId/helpful', requireAuth, handle(async (req, res) => {
    const id = positiveInt(param(req, 'id'));
    const reviewId = positiveInt(param(req, 'reviewId'));
    if (!id || !reviewId) { res.status(400).json({ message: 'Invalid id' }); return; }
    sendUpstream(res, await up.product.post(`/api/products/${id}/reviews/${reviewId}/helpful`, undefined, {
      headers: identityHeaders(req.user),
    }));
  }));

  // Admin edits and removals go through the same product-service routes; the admin role is what allows them.
  r.put('/:id/reviews/:reviewId/admin', ...admin, handle(async (req, res) => {
    const id = positiveInt(param(req, 'id'));
    const reviewId = positiveInt(param(req, 'reviewId'));
    if (!id || !reviewId) { res.status(400).json({ message: 'Invalid id' }); return; }
    const body = { rating: req.body?.rating, comment: req.body?.comment };
    const upstream = await up.product.put(`/api/products/${id}/reviews/${reviewId}`, body, {
      headers: identityHeaders(req.user),
    });
    audit(up, req, 'admin.review.update', `review:${reviewId}`, { product_id: id, rating: body.rating });
    sendUpstream(res, upstream);
  }));

  r.delete('/:id/reviews/:reviewId/admin', ...admin, handle(async (req, res) => {
    const id = positiveInt(param(req, 'id'));
    const reviewId = positiveInt(param(req, 'reviewId'));
    if (!id || !reviewId) { res.status(400).json({ message: 'Invalid id' }); return; }
    const upstream = await up.product.delete(`/api/products/${id}/reviews/${reviewId}`, {
      headers: identityHeaders(req.user),
    });
    audit(up, req, 'admin.review.delete', `review:${reviewId}`, { product_id: id });
    sendUpstream(res, upstream);
  }));

  return r;
}
