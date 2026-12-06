import { Response, Router, RequestHandler } from 'express';
import { AuthRequest, requireAdmin } from '../auth.middleware';
import { Config } from '../config';
import { Upstreams, audit, handle, param, positiveInt, sendUpstream } from '../upstream';

const MAX_PER_ITEM = 99;
const MAX_LINES = 50;

type Line = { productId: number; quantity: number };

/** Merges repeated products and keeps only whole, positive quantities. Returns null when anything is off. */
function readLines(body: any): Line[] | null {
  if (!Array.isArray(body?.items) || body.items.length === 0 || body.items.length > MAX_LINES) return null;
  const merged = new Map<number, number>();
  for (const item of body.items) {
    const productId = positiveInt(item?.productId);
    const quantity = positiveInt(item?.quantity);
    if (!productId || !quantity) return null;
    const total = (merged.get(productId) ?? 0) + quantity;
    if (total > MAX_PER_ITEM) return null;
    merged.set(productId, total);
  }
  return [...merged].map(([productId, quantity]) => ({ productId, quantity }));
}

export function orderRoutes(up: Upstreams, cfg: Config, requireAuth: RequestHandler): Router {
  const r = Router();
  const admin = [requireAuth, requireAdmin];

  /** Loads an order and answers 404/403 itself unless the caller owns it or is an admin. */
  async function ownedOrder(req: AuthRequest, res: Response): Promise<any | null> {
    const id = positiveInt(param(req, 'id'));
    if (!id) { res.status(400).json({ message: 'Invalid order id' }); return null; }
    let order: any;
    try {
      order = (await up.order.get(`/api/orders/${id}`)).data;
    } catch (err: any) {
      if (err.response?.status === 404) { res.status(404).json({ message: 'Order not found' }); return null; }
      throw err;
    }
    const mine = req.user!.orderUserId != null && order.userId === req.user!.orderUserId;
    if (!mine && req.user!.role !== 'admin') { res.status(403).json({ message: 'Access denied' }); return null; }
    return order;
  }

  r.get('/', ...admin, handle(async (req, res) => {
    sendUpstream(res, await up.order.get('/api/orders', { params: req.query }));
  }));

  // Prices, categories and the buyer come from the services and the token. Nothing the browser sends is trusted for them.
  r.post('/', requireAuth, handle(async (req, res) => {
    const lines = readLines(req.body);
    if (!lines) {
      res.status(400).json({ message: `Add 1 to ${MAX_LINES} items, up to ${MAX_PER_ITEM} of each` });
      return;
    }
    const buyer = req.user!.orderUserId;
    if (buyer == null) {
      res.status(400).json({ message: 'Your account has no order number yet. Sign in again.' });
      return;
    }

    const products: any[] = [];
    for (const line of lines) {
      try {
        products.push((await up.product.get(`/api/products/${line.productId}`)).data);
      } catch (err: any) {
        if (err.response?.status === 404) {
          res.status(400).json({ message: `Product ${line.productId} does not exist` });
          return;
        }
        throw err;
      }
    }

    await up.product.post('/api/products/reserve', { items: lines });
    try {
      const upstream = await up.order.post('/api/orders', {
        userId: buyer,
        items: lines.map((line, i) => ({
          productId: line.productId,
          quantity: line.quantity,
          unitPrice: String(products[i].price),
          category: products[i].category ?? null,
        })),
        couponCode: typeof req.body.couponCode === 'string' ? req.body.couponCode.slice(0, 50) : undefined,
        shippingAddress: typeof req.body.shippingAddress === 'string' ? req.body.shippingAddress.slice(0, 500) : undefined,
      });
      sendUpstream(res, upstream);
    } catch (err) {
      await up.product.post('/api/products/release', { items: lines }).catch(() => undefined);
      throw err;
    }
  }));

  // Promotions come before "/:id" so the word "promotions" is not read as an order id.
  r.get('/promotions', ...admin, handle(async (_req, res) => sendUpstream(res, await up.order.get('/api/orders/promotions'))));

  r.post('/promotions', ...admin, handle(async (req, res) => {
    const upstream = await up.order.post('/api/orders/promotions', req.body);
    audit(up, req, 'admin.promotion.upsert', `promotion:${req.body?.code ?? 'unknown'}`, {
      percentOff: req.body?.percentOff,
      categoryScope: req.body?.categoryScope ?? null,
      maxUses: req.body?.maxUses ?? null,
    });
    sendUpstream(res, upstream);
  }));

  r.patch('/promotions/:code', ...admin, handle(async (req, res) => {
    const code = encodeURIComponent(param(req, 'code'));
    const upstream = await up.order.patch(`/api/orders/promotions/${code}`, req.body);
    audit(up, req, 'admin.promotion.update', `promotion:${param(req, 'code')}`, { fields: Object.keys(req.body || {}) });
    sendUpstream(res, upstream);
  }));

  r.patch('/promotions/:code/toggle', ...admin, handle(async (req, res) => {
    const code = encodeURIComponent(param(req, 'code'));
    const upstream = await up.order.patch(`/api/orders/promotions/${code}/toggle`);
    audit(up, req, 'admin.promotion.toggle', `promotion:${param(req, 'code')}`, { active: upstream.data?.active });
    sendUpstream(res, upstream);
  }));

  r.delete('/promotions/:code', ...admin, handle(async (req, res) => {
    const code = encodeURIComponent(param(req, 'code'));
    const upstream = await up.order.delete(`/api/orders/promotions/${code}`);
    audit(up, req, 'admin.promotion.delete', `promotion:${param(req, 'code')}`);
    sendUpstream(res, upstream);
  }));

  r.get('/user/:userId', requireAuth, handle(async (req, res) => {
    const requested = positiveInt(param(req, 'userId'));
    const mine = requested != null && req.user!.orderUserId === requested;
    if (!requested || (!mine && req.user!.role !== 'admin')) {
      res.status(403).json({ message: 'Access denied' });
      return;
    }
    sendUpstream(res, await up.order.get(`/api/orders/user/${requested}`));
  }));

  r.get('/:id', requireAuth, handle(async (req, res) => {
    const order = await ownedOrder(req, res);
    if (order) res.json(order);
  }));

  r.patch('/:id', ...admin, handle(async (req, res) => {
    const id = positiveInt(param(req, 'id'));
    if (!id) { res.status(400).json({ message: 'Invalid order id' }); return; }
    const upstream = await up.order.patch(`/api/orders/${id}`, { status: req.body?.status });
    audit(up, req, 'admin.order.update', `order:${id}`, { status: req.body?.status });
    sendUpstream(res, upstream);
  }));

  r.post('/:id/shipment', ...admin, handle(async (req, res) => {
    const id = positiveInt(param(req, 'id'));
    if (!id) { res.status(400).json({ message: 'Invalid order id' }); return; }
    const body = { status: req.body?.status, trackingId: req.body?.trackingId };
    const upstream = await up.order.post(`/api/orders/${id}/shipment`, body);
    audit(up, req, 'admin.order.shipment', `order:${id}`, body);
    sendUpstream(res, upstream);
  }));

  r.post('/:id/payment-intent', requireAuth, handle(async (req, res) => {
    const order = await ownedOrder(req, res);
    if (!order) return;
    sendUpstream(res, await up.order.post(`/api/orders/${order.id}/payment-intent`));
  }));

  // There is no real payment provider here. With PAYMENT_SIMULATION=true a customer may confirm their own
  // payment (demo checkout); otherwise only an admin can, standing in for the provider's callback.
  r.post('/:id/payment-webhook', requireAuth, handle(async (req, res) => {
    if (!cfg.paymentSimulation && req.user!.role !== 'admin') {
      res.status(403).json({ message: 'Payments are confirmed by the payment provider' });
      return;
    }
    const order = await ownedOrder(req, res);
    if (!order) return;
    const body = { paymentReference: req.body?.paymentReference, status: req.body?.status };
    sendUpstream(res, await up.order.post(`/api/orders/${order.id}/payment-webhook`, body));
  }));

  return r;
}
