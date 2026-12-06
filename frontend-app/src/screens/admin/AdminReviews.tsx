import PaginationControls from '../../components/PaginationControls'
import type { Shop } from '../../hooks/useShop'

export default function AdminReviews({ shop }: { shop: Shop }) {
  const {
    adminReviews,
    adminReviewsLoading,
    adminReviewsQuery,
    setAdminReviewsQuery,
    adminReviewsPage,
    setAdminReviewsPage,
    adminReviewsTotal,
    setAdminReviewEdit,
    ADMIN_PAGE_SIZE,
    handleAdminReviewDelete,
  } = shop
  return (
    <>
      <>
        <div className="catalog-filters">
          <input
            className="filter-input"
            placeholder="Search reviews (author/comment)"
            value={adminReviewsQuery}
            onChange={(e) => {
              setAdminReviewsQuery(e.target.value)
              setAdminReviewsPage(1)
            }}
          />
        </div>
        {adminReviewsLoading && <p className="catalog-empty">Loading reviews…</p>}
        {!adminReviewsLoading && (
          <>
            <ul className="admin-order-list">
              {adminReviews.map((r) => (
                <li key={r.id} className="admin-order-row">
                  <div>
                    <span className="order-id">Review #{r.id}</span>
                    <span>Product {r.product_id}</span>
                    <span>{r.author_name}</span>
                    <span>★ {r.rating}</span>
                    {r.comment && <span>{r.comment}</span>}
                  </div>
                  <div className="admin-product-actions">
                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={() =>
                        setAdminReviewEdit({
                          id: r.id,
                          product_id: r.product_id,
                          author_name: r.author_name,
                          rating: r.rating,
                          comment: r.comment ?? '',
                        })
                      }
                    >
                      Edit
                    </button>
                    <button type="button" className="btn-danger" onClick={() => handleAdminReviewDelete(r.id)}>
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <PaginationControls
              page={adminReviewsPage}
              pageSize={ADMIN_PAGE_SIZE}
              total={adminReviewsTotal}
              loading={adminReviewsLoading}
              onPageChange={setAdminReviewsPage}
            />
          </>
        )}
      </>
    </>
  )
}
