import PaginationControls from '../../components/PaginationControls'
import type { Shop } from '../../hooks/useShop'

export default function AdminProducts({ shop }: { shop: Shop }) {
  const {
    adminProducts,
    adminProductsLoading,
    adminTab,
    adminProductsPage,
    setAdminProductsPage,
    adminProductsTotal,
    ADMIN_PAGE_SIZE,
    openAdminForm,
    handleAdminDelete,
  } = shop
  return (
    <>
    {adminTab === 'products' && adminProductsLoading && (
      <div className="orders-loading">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="product-card skeleton" />
        ))}
      </div>
    )}
    {adminTab === 'products' && !adminProductsLoading && adminProducts.length === 0 && (
      <p className="catalog-empty">No products. Add one above.</p>
    )}
    {adminTab === 'products' && !adminProductsLoading && adminProducts.length > 0 && (
      <>
        <ul className="admin-product-list">
          {adminProducts.map((p) => (
            <li key={p.id} className="admin-product-row">
              <div>
                <strong>{p.name}</strong>
                {p.category && <span className="badge">{p.category}</span>}
                <span className="admin-product-meta">
                  ${p.price.toFixed(2)} · {p.stock} in stock
                </span>
              </div>
              <div className="admin-product-actions">
                <button type="button" className="btn-ghost" onClick={() => openAdminForm(p)}>
                  Edit
                </button>
                <button type="button" className="btn-danger" onClick={() => handleAdminDelete(p.id)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
        <PaginationControls
          page={adminProductsPage}
          pageSize={ADMIN_PAGE_SIZE}
          total={adminProductsTotal}
          loading={adminProductsLoading}
          onPageChange={setAdminProductsPage}
        />
      </>
    )}

    </>
  )
}
