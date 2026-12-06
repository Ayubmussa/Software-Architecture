import type { Shop } from '../../hooks/useShop'

export default function AdminAnalytics({ shop }: { shop: Shop }) {
  const {
    orderAnalytics,
    orderAnalyticsLoading,
    orderAnalyticsWindow,
    setOrderAnalyticsWindow,
    loadOrderAnalytics,
  } = shop
  return (
    <>
      <>
        <div className="catalog-filters">
          <span className="filter-input" style={{ display: 'inline-flex', alignItems: 'center' }}>
            Window:
          </span>
          {([7, 14, 30, 90] as const).map((d) => (
            <button
              key={d}
              type="button"
              className={orderAnalyticsWindow === d ? 'btn-secondary active' : 'btn-ghost'}
              onClick={() => setOrderAnalyticsWindow(d)}
            >
              {d}d
            </button>
          ))}
          <button
            type="button"
            className="btn-secondary"
            onClick={() => loadOrderAnalytics(orderAnalyticsWindow)}
          >
            Refresh
          </button>
        </div>
        {orderAnalyticsLoading && <p className="catalog-empty">Loading analytics…</p>}
        {!orderAnalyticsLoading && !orderAnalytics && (
          <p className="catalog-empty">
            No analytics yet. Make sure RabbitMQ is running and the order-service is started with the
            <code> rabbit </code> profile so <code>order.placed</code> events flow into the user-service projection.
          </p>
        )}
        {!orderAnalyticsLoading && orderAnalytics && (
          <>
            <div className="analytics-summary">
              <div className="analytics-card">
                <span className="analytics-label">Total orders</span>
                <span className="analytics-value">{orderAnalytics.summary.totalOrders}</span>
              </div>
              <div className="analytics-card">
                <span className="analytics-label">Total revenue</span>
                <span className="analytics-value">${orderAnalytics.summary.totalRevenue.toFixed(2)}</span>
              </div>
              <div className="analytics-card">
                <span className="analytics-label">Unique buyers</span>
                <span className="analytics-value">{orderAnalytics.summary.uniqueUsers}</span>
              </div>
              <div className="analytics-card">
                <span className="analytics-label">Avg. order</span>
                <span className="analytics-value">
                  ${
                    (orderAnalytics.summary.totalOrders > 0
                      ? orderAnalytics.summary.totalRevenue / orderAnalytics.summary.totalOrders
                      : 0).toFixed(2)
                  }
                </span>
              </div>
            </div>

            <h4 style={{ marginTop: '1.4rem', marginBottom: '0.6rem' }}>
              Orders per day (last {orderAnalytics.summary.windowDays} days)
            </h4>
            {orderAnalytics.daily.length === 0 ? (
              <p className="catalog-empty">No orders in this window.</p>
            ) : (
              <div className="analytics-bars">
                {(() => {
                  const maxOrders = Math.max(1, ...orderAnalytics.daily.map((d) => d.orders))
                  return orderAnalytics.daily.map((d) => (
                    <div key={d.day} className="analytics-bar-row">
                      <span className="analytics-bar-label">{d.day}</span>
                      <div className="analytics-bar-track">
                        <div
                          className="analytics-bar-fill"
                          style={{ width: `${(d.orders / maxOrders) * 100}%` }}
                        />
                      </div>
                      <span className="analytics-bar-value">
                        {d.orders} · ${d.revenue.toFixed(2)}
                      </span>
                    </div>
                  ))
                })()}
              </div>
            )}

            <h4 style={{ marginTop: '1.4rem', marginBottom: '0.6rem' }}>Top customers</h4>
            {orderAnalytics.topUsers.length === 0 ? (
              <p className="catalog-empty">No customer activity yet.</p>
            ) : (
              <ul className="review-list">
                {orderAnalytics.topUsers.map((u) => (
                  <li key={u.orderUserId} className="review-item">
                    <strong>{u.name ?? `User #${u.orderUserId}`}</strong>
                    {u.email && <span> · {u.email}</span>}
                    <span> · {u.orders} orders · ${u.revenue.toFixed(2)}</span>
                  </li>
                ))}
              </ul>
            )}

            <h4 style={{ marginTop: '1.4rem', marginBottom: '0.6rem' }}>Recent events</h4>
            {orderAnalytics.recent.length === 0 ? (
              <p className="catalog-empty">No events yet.</p>
            ) : (
              <ul className="review-list">
                {orderAnalytics.recent.map((r) => (
                  <li key={r.orderId} className="review-item">
                    <strong>Order #{r.orderId}</strong>
                    {r.userId != null && <span> · user {r.userId}</span>}
                    <span> · ${Number(r.totalAmount || 0).toFixed(2)}</span>
                    {r.status && <span className="badge subtle"> {r.status}</span>}
                    <span> · {new Date(r.occurredAt).toLocaleString()}</span>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </>
    </>
  )
}
