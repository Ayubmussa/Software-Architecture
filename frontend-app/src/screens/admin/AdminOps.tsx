import PaginationControls from '../../components/PaginationControls'
import type { Shop } from '../../hooks/useShop'

export default function AdminOps({ shop }: { shop: Shop }) {
  const {
    opsOverview,
    adminAuditEntries,
    adminAuditLoading,
    adminAuditQuery,
    setAdminAuditQuery,
    adminAuditPage,
    setAdminAuditPage,
    adminAuditTotal,
    AUDIT_PAGE_SIZE,
    loadOpsOverview,
    loadAdminAuditLogs,
  } = shop
  return (
    <>
      <>
        <div className="review-list">
          <div className="review-item">
            <strong>Gateway</strong> <span className="badge subtle">{opsOverview?.gateway ?? 'unknown'}</span>
          </div>
          <div className="review-item">
            <strong>User Service</strong> <span className="badge subtle">{opsOverview?.services?.user ?? 'unknown'}</span>
          </div>
          <div className="review-item">
            <strong>Product Service</strong> <span className="badge subtle">{opsOverview?.services?.product ?? 'unknown'}</span>
          </div>
          <div className="review-item">
            <strong>Order Service</strong> <span className="badge subtle">{opsOverview?.services?.order ?? 'unknown'}</span>
          </div>
          <button type="button" className="btn-secondary" onClick={loadOpsOverview}>Refresh</button>
        </div>
        <div className="catalog-filters">
          <input
            className="filter-input"
            placeholder="Search audit logs"
            value={adminAuditQuery}
            onChange={(e) => {
              setAdminAuditQuery(e.target.value)
              setAdminAuditPage(1)
            }}
          />
          <button type="button" className="btn-secondary" onClick={loadAdminAuditLogs}>Reload logs</button>
        </div>
        {adminAuditLoading && <p className="catalog-empty">Loading audit logs…</p>}
        {!adminAuditLoading && adminAuditEntries.length === 0 && (
          <p className="catalog-empty">
            {adminAuditQuery
              ? 'No audit logs match your search.'
              : 'No audit logs yet. Perform an admin action (edit a product, change an order status, toggle a promotion, etc.) and it will appear here.'}
          </p>
        )}
        {!adminAuditLoading && adminAuditEntries.length > 0 && (
          <>
            <ul className="admin-order-list">
              {adminAuditEntries.map((log) => (
                <li key={log.id} className="admin-order-row">
                  <div>
                    <span className="order-id">{log.action}</span>
                    <span>{log.target}</span>
                    <span>{new Date(log.createdAt).toLocaleString()}</span>
                    <span>{log.actor?.email ?? 'system'}</span>
                    {log.details && Object.keys(log.details).length > 0 && (
                      <span className="badge subtle">
                        {Object.entries(log.details)
                          .filter(([, v]) => v != null && v !== '')
                          .slice(0, 3)
                          .map(([k, v]) => `${k}=${typeof v === 'object' ? JSON.stringify(v) : String(v)}`)
                          .join(' · ')}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            <PaginationControls
              page={adminAuditPage}
              pageSize={AUDIT_PAGE_SIZE}
              total={adminAuditTotal}
              loading={adminAuditLoading}
              onPageChange={setAdminAuditPage}
            />
          </>
        )}
      </>
    </>
  )
}
