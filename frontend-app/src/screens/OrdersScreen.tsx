import { motion } from 'framer-motion'

import { buildShipmentSteps } from '../lib/shop'
import type { Shop } from '../hooks/useShop'

export default function OrdersScreen({ shop }: { shop: Shop }) {
  const {
    orders,
    ordersLoading,
    orderProductNames,
  } = shop
  return (
    <motion.section
      key="orders"
      className="panel catalog-panel"
      initial={{ opacity: 0, scale: 0.98, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98, y: -20 }}
      transition={{ duration: 0.35 }}
    >
      <div className="catalog-header">
        <h2>My orders</h2>
        <p>Orders placed through the Java order service.</p>
      </div>
      {ordersLoading && (
        <div className="orders-loading">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="product-card skeleton" />
          ))}
        </div>
      )}
      {!ordersLoading && (!orders || orders.length === 0) && (
        <motion.p className="catalog-empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          No orders yet. Add items from the catalog and checkout.
        </motion.p>
      )}
      {!ordersLoading && orders && orders.length > 0 && (
        <ul className="orders-list">
          {orders.map((order, idx) => (
            <motion.li
              key={order.id}
              className="order-card"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06 }}
            >
              <div className="order-card-header">
                <span className="order-id">Order #{order.id}</span>
                <span className="order-status badge">{order.status}</span>
              </div>
              <div className="order-card-meta">
                <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                <span className="order-total">${Number(order.totalAmount).toFixed(2)}</span>
              </div>
              {(order.couponCode || Number(order.discountAmount || 0) > 0) && (
                <div className="order-card-meta">
                  {order.couponCode && <span>Coupon: {order.couponCode}</span>}
                  {Number(order.discountAmount || 0) > 0 && (
                    <span className="order-total">Saved ${Number(order.discountAmount).toFixed(2)}</span>
                  )}
                </div>
              )}
              {(order.shippingAddress || order.shipmentTrackingId) && (
                <div className="order-card-meta">
                  {order.shippingAddress && <span>Ship to: {order.shippingAddress}</span>}
                  {order.shipmentTrackingId && <span>Tracking: {order.shipmentTrackingId}</span>}
                </div>
              )}
              {order.status?.toUpperCase() !== 'CANCELLED' && (
                <ol className="shipment-timeline" aria-label="Order progress">
                  {buildShipmentSteps(order).map((step, i, arr) => (
                    <li
                      key={step.key}
                      className={
                        'shipment-step' +
                        (step.done ? ' is-done' : '') +
                        (step.active ? ' is-active' : '') +
                        (i === arr.length - 1 ? ' is-last' : '')
                      }
                    >
                      <span className="shipment-step-dot" aria-hidden="true" />
                      <span className="shipment-step-text">
                        <span className="shipment-step-label">{step.label}</span>
                        {step.at && (
                          <span className="shipment-step-time">
                            {new Date(step.at).toLocaleString(undefined, {
                              month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
                            })}
                          </span>
                        )}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
              <ul className="order-items-preview">
                {order.items.slice(0, 4).map((it) => (
                  <li key={it.id}>
                    {it.quantity}× {orderProductNames[it.productId] ?? `Product #${it.productId}`} — ${Number(it.unitPrice).toFixed(2)} each
                  </li>
                ))}
                {order.items.length > 4 && (
                  <li className="order-more">+{order.items.length - 4} more</li>
                )}
              </ul>
            </motion.li>
          ))}
        </ul>
      )}
    </motion.section>
  )
}
