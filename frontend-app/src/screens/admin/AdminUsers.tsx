import PaginationControls from '../../components/PaginationControls'
import type { Shop } from '../../hooks/useShop'

export default function AdminUsers({ shop }: { shop: Shop }) {
  const {
    adminUsers,
    adminUsersLoading,
    adminUsersQuery,
    setAdminUsersQuery,
    adminUsersPage,
    setAdminUsersPage,
    adminUsersTotal,
    ADMIN_PAGE_SIZE,
    handleAdminUserPatch,
    handleAdminUserDelete,
  } = shop
  return (
    <>
      <>
        <div className="catalog-filters">
          <input
            className="filter-input"
            placeholder="Search users (name/email/role)"
            value={adminUsersQuery}
            onChange={(e) => {
              setAdminUsersQuery(e.target.value)
              setAdminUsersPage(1)
            }}
          />
        </div>
        {adminUsersLoading && <p className="catalog-empty">Loading users…</p>}
        {!adminUsersLoading && (
          <>
            <ul className="admin-order-list">
              {adminUsers.map((u) => (
                <li key={u._id} className="admin-order-row">
                  <div>
                    <span className="order-id">{u.name}</span>
                    <span>{u.email}</span>
                    <span className="badge subtle">{u.role}</span>
                    <span className="badge subtle">{u.isActive ? 'ACTIVE' : 'DISABLED'}</span>
                  </div>
                  <div className="admin-product-actions">
                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={() => handleAdminUserPatch(u._id, { role: u.role === 'admin' ? 'customer' : 'admin' })}
                    >
                      Toggle role
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => handleAdminUserPatch(u._id, { isActive: !u.isActive })}
                    >
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                    <button type="button" className="btn-danger" onClick={() => handleAdminUserDelete(u._id)}>
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <PaginationControls
              page={adminUsersPage}
              pageSize={ADMIN_PAGE_SIZE}
              total={adminUsersTotal}
              loading={adminUsersLoading}
              onPageChange={setAdminUsersPage}
            />
          </>
        )}
      </>
    </>
  )
}
