import {
  adminTogglePromotion,
  adminDeletePromotion,
} from '../../api/admin'

import PaginationControls from '../../components/PaginationControls'
import type { Shop } from '../../hooks/useShop'

export default function AdminPromotions({ shop }: { shop: Shop }) {
  const {
    categories,
    adminPromotions,
    adminPromotionsLoading,
    adminPromotionsPage,
    setAdminPromotionsPage,
    newPromotion,
    setNewPromotion,
    token,
    ADMIN_PAGE_SIZE,
    pagedAdminPromotions,
    loadAdminPromotions,
    handleAdminPromotionCreate,
  } = shop
  return (
    <>
      <>
        <form className="catalog-filters" onSubmit={handleAdminPromotionCreate}>
          <input
            className="filter-input"
            placeholder="CODE"
            value={newPromotion.code}
            onChange={(e) => setNewPromotion((d) => ({ ...d, code: e.target.value.toUpperCase() }))}
            required
          />
          <input
            className="filter-input filter-input--num"
            type="number"
            min={1}
            max={90}
            placeholder="% off"
            value={newPromotion.percentOff}
            onChange={(e) => setNewPromotion((d) => ({ ...d, percentOff: e.target.value }))}
          />
          <input
            className="filter-input filter-input--num"
            type="number"
            min={0}
            placeholder="Min basket"
            value={newPromotion.minBasketAmount}
            onChange={(e) => setNewPromotion((d) => ({ ...d, minBasketAmount: e.target.value }))}
          />
          <input
            className="filter-input filter-input--num"
            type="number"
            min={1}
            placeholder="Max uses"
            value={newPromotion.maxUses}
            onChange={(e) => setNewPromotion((d) => ({ ...d, maxUses: e.target.value }))}
          />
          <select
            className="filter-input"
            value={newPromotion.categoryScope}
            onChange={(e) => setNewPromotion((d) => ({ ...d, categoryScope: e.target.value }))}
            title="Limit discount to one product category"
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <input
            className="filter-input"
            type="datetime-local"
            value={newPromotion.expiresAt}
            onChange={(e) => setNewPromotion((d) => ({ ...d, expiresAt: e.target.value }))}
            title="Optional expiration date"
          />
          <button type="submit" className="btn-primary">Create/Update</button>
        </form>
        {adminPromotionsLoading && <p className="catalog-empty">Loading promotions…</p>}
        {!adminPromotionsLoading && (
          <>
            <ul className="admin-order-list">
              {pagedAdminPromotions.map((p) => (
                <li key={p.code} className="admin-order-row">
                  <div>
                    <span className="order-id">{p.code}</span>
                    <span>{Math.round((p.percentOff || 0) * 100)}% off</span>
                    <span>min ${Number(p.minBasketAmount || 0).toFixed(2)}</span>
                    <span>{p.categoryScope ? `category ${p.categoryScope}` : 'all categories'}</span>
                    <span>uses {p.usedCount}{p.maxUses ? `/${p.maxUses}` : ''}</span>
                    {p.expiresAt && <span>expires {new Date(p.expiresAt).toLocaleDateString()}</span>}
                    <span className="badge subtle">{p.active ? 'ACTIVE' : 'INACTIVE'}</span>
                  </div>
                  <div className="admin-product-actions">
                    <button type="button" className="btn-secondary" onClick={() => adminTogglePromotion(p.code, token ?? null).then(loadAdminPromotions)}>
                      Toggle
                    </button>
                    <button type="button" className="btn-danger" onClick={() => adminDeletePromotion(p.code, token ?? null).then(loadAdminPromotions)}>
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <PaginationControls
              page={adminPromotionsPage}
              pageSize={ADMIN_PAGE_SIZE}
              total={adminPromotions.length}
              loading={adminPromotionsLoading}
              onPageChange={setAdminPromotionsPage}
            />
          </>
        )}
      </>
    </>
  )
}
