import { updateOrderStatus } from '../../api/orders'
import PaginationControls from '../../components/PaginationControls'
import type { Shop } from '../../hooks/useShop'

export default function AdminOrders({ shop }: { shop: Shop }) {
  const {
    allOrders,
    setAllOrders,
    allOrdersLoading,
    adminOrdersPage,
    setAdminOrdersPage,
    adminOrdersTotal,
    shipmentDrafts,
    setShipmentDrafts,
    token,
    ADMIN_PAGE_SIZE,
    handleAdminShipment,
  } = shop
  return (
    <>
      <>
        {allOrdersLoading && <p className="catalog-empty">Loading orders…</p>}
        {!allOrdersLoading && allOrders.length === 0 && (
          <p className="catalog-empty">No orders.</p>
        )}
        {!allOrdersLoading && allOrders.length > 0 && (
          <>
            <ul className="admin-order-list">
              {allOrders.map((order) => (
                <li key={order.id} className="admin-order-row">
                  <div>
                    <span className="order-id">#{order.id}</span>
                    <span>User {order.userId}</span>
                    <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                    <span className="order-total">${Number(order.totalAmount).toFixed(2)}</span>
                    {order.couponCode && <span>Coupon {order.couponCode}</span>}
                  </div>
                  <select
                    value={order.status}
                    onChange={(e) => {
                      const newStatus = e.target.value
                      updateOrderStatus(order.id, newStatus, token)
                        .then((updated) => setAllOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o))))
                        .catch(() => {})
                    }}
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="PAID">PAID</option>
                    <option value="SHIPPED">SHIPPED</option>
                    <option value="COMPLETED">COMPLETED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                  <div className="admin-product-actions">
                    <input
                      className="filter-input filter-input--short"
                      placeholder="Tracking ID"
                      value={shipmentDrafts[order.id]?.trackingId ?? order.shipmentTrackingId ?? ''}
                      onChange={(e) =>
                        setShipmentDrafts((prev) => ({
                          ...prev,
                          [order.id]: {
                            trackingId: e.target.value,
                            status: prev[order.id]?.status ?? 'SHIPPED',
                          },
                        }))
                      }
                    />
                    <select
                      value={shipmentDrafts[order.id]?.status ?? 'SHIPPED'}
                      onChange={(e) =>
                        setShipmentDrafts((prev) => ({
                          ...prev,
                          [order.id]: {
                            trackingId: prev[order.id]?.trackingId ?? order.shipmentTrackingId ?? '',
                            status: e.target.value as 'SHIPPED' | 'DELIVERED',
                          },
                        }))
                      }
                    >
                      <option value="SHIPPED">SHIPPED</option>
                      <option value="DELIVERED">DELIVERED</option>
                    </select>
                    <button type="button" className="btn-secondary" onClick={() => handleAdminShipment(order)}>
                      Update shipment
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <PaginationControls
              page={adminOrdersPage}
              pageSize={ADMIN_PAGE_SIZE}
              total={adminOrdersTotal}
              loading={allOrdersLoading}
              onPageChange={setAdminOrdersPage}
            />
          </>
        )}
      </>
    </>
  )
}
