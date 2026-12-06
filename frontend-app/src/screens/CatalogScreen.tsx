import { AnimatePresence, motion } from 'framer-motion'

import PaginationControls from '../components/PaginationControls'
import type { Shop } from '../hooks/useShop'

export default function CatalogScreen({ shop }: { shop: Shop }) {
  const {
    products,
    productsLoading,
    cartOpen,
    setCartOpen,
    checkoutLoading,
    checkoutMessage,
    couponCode,
    setCouponCode,
    shippingAddress,
    setShippingAddress,
    searchQuery,
    setSearchQuery,
    wishlistIds,
    categoryFilter,
    setCategoryFilter,
    minPrice,
    setMinPrice,
    maxPrice,
    setMaxPrice,
    inStockOnly,
    setInStockOnly,
    categories,
    productPage,
    setProductPage,
    productTotal,
    user,
    items,
    total,
    addToCart,
    removeFromCart,
    CATALOG_PAGE_SIZE,
    loadProducts,
    openProduct,
    handleCheckout,
    toggleWishlist,
  } = shop
  return (
    <>
      <motion.section
        key="catalog"
        className="panel catalog-panel"
        initial={{ opacity: 0, scale: 0.95, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 20 }}
        transition={{ duration: 0.35 }}
      >
        <div className="catalog-header">
          <h2>Products</h2>
          <p>Served by the FastAPI product service through the TypeScript gateway.</p>
        </div>
        <motion.div
          className="catalog-filters"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <input
            type="text"
            className="filter-input"
            placeholder="Search by name or description…"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              setProductPage(1)
            }}
            onKeyDown={(e) => e.key === 'Enter' && loadProducts(productPage)}
          />
          <select
            className="filter-input filter-select"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value)
              setProductPage(1)
            }}
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input
            type="number"
            className="filter-input filter-input--num"
            placeholder="Min price"
            min={0}
            step={0.01}
            value={minPrice}
            onChange={(e) => {
              setMinPrice(e.target.value)
              setProductPage(1)
            }}
            onKeyDown={(e) => e.key === 'Enter' && loadProducts(productPage)}
          />
          <input
            type="number"
            className="filter-input filter-input--num"
            placeholder="Max price"
            min={0}
            step={0.01}
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value)
              setProductPage(1)
            }}
            onKeyDown={(e) => e.key === 'Enter' && loadProducts(productPage)}
          />
          <label className="filter-check">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => {
                setInStockOnly(e.target.checked)
                setProductPage(1)
              }}
            />
            <span>In stock only</span>
          </label>
          <div className="filter-actions">
            <motion.button
              type="button"
              className="btn-primary"
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => loadProducts(productPage)}
              disabled={productsLoading}
            >
              {productsLoading ? 'Searching…' : 'Search'}
            </motion.button>
            <motion.button
              type="button"
              className="btn-secondary"
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setSearchQuery('')
                setCategoryFilter('')
                setMinPrice('')
                setMaxPrice('')
                setInStockOnly(false)
                setProductPage(1)
              }}
            >
              Clear
            </motion.button>
          </div>
        </motion.div>
        <div className="catalog-grid">
          {productsLoading && (
            <>
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="product-card skeleton" />
              ))}
            </>
          )}
          {!productsLoading && products?.length === 0 && (
            <motion.p
              className="catalog-empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              No products match your filters. Try different criteria or clear filters.
            </motion.p>
          )}
          {!productsLoading &&
            (products?.length ?? 0) > 0 &&
            products?.map((p) => (
              <motion.article
                key={p.id}
                className="product-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                whileHover={{ y: -4, boxShadow: '0 18px 50px rgba(15,23,42,0.8)' }}
              >
                <div
                  className="product-card-clickable"
                  onClick={() => openProduct(p.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && openProduct(p.id)}
                >
                  {p.image_url && (
                    <img src={p.image_url} alt="" className="product-card-img" />
                  )}
                  <div className="product-title-row">
                    <h3>{p.name}</h3>
                    <span className="product-price">${p.price.toFixed(2)}</span>
                  </div>
                  {p.description && <p className="product-desc">{p.description}</p>}
                  <div className="product-meta">
                    {p.category && <span className="badge">{p.category}</span>}
                    <span className="badge subtle">{p.stock} in stock</span>
                    <span className="badge subtle">{p.rating_count ? `★ ${p.rating_avg?.toFixed(1)} (${p.rating_count})` : 'No ratings'}</span>
                  </div>
                </div>
                <div className="product-card-actions">
                  <motion.button
                    className="btn-secondary"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => toggleWishlist(p.id)}
                  >
                    {wishlistIds.includes(p.id) ? 'Saved' : 'Save'}
                  </motion.button>
                  <motion.button
                    className="btn-ghost"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => openProduct(p.id)}
                  >
                    View
                  </motion.button>
                  <motion.button
                    className="btn-primary"
                    whileHover={{ scale: 1.02, y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      addToCart(p)
                      setCartOpen(true)
                    }}
                  >
                    Add to cart
                  </motion.button>
                </div>
              </motion.article>
            ))}
        </div>
        <PaginationControls
          page={productPage}
          pageSize={CATALOG_PAGE_SIZE}
          total={productTotal}
          loading={productsLoading}
          onPageChange={setProductPage}
        />
        {checkoutMessage && <div className="toast-success">{checkoutMessage}</div>}
      </motion.section>

      <motion.button
        className="cart-fab"
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.96 }}
        onClick={() => setCartOpen((v) => !v)}
      >
        Cart ({items.length})
      </motion.button>

      <AnimatePresence>
        {cartOpen && (
          <motion.aside
            key="cart"
            className="cart-panel"
            initial={{ x: 320, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 320, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
          >
            <div className="cart-header">
              <h3>Your cart</h3>
              <button onClick={() => setCartOpen(false)}>Close</button>
            </div>
            {items.length === 0 ? (
              <p className="cart-empty">No items yet. Add something from the catalog.</p>
            ) : (
              <>
                <ul className="cart-list">
                  {items.map((item) => (
                    <li key={item.product.id} className="cart-item">
                      <div>
                        <div className="cart-item-name">{item.product.name}</div>
                        <div className="cart-item-meta">
                          {item.quantity} × ${item.product.price.toFixed(2)}
                        </div>
                      </div>
                      <button onClick={() => removeFromCart(item.product.id)}>Remove</button>
                    </li>
                  ))}
                </ul>
                <div className="cart-footer">
                  <div className="cart-total">Total: ${total.toFixed(2)}</div>
                  <label className="field">
                    <span>Promo code (optional)</span>
                    <input
                      type="text"
                      placeholder="WELCOME10 / SAVE20 / VIP30"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    />
                  </label>
                  <label className="field">
                    <span>Shipping address</span>
                    <input
                      type="text"
                      placeholder="Street, city, country"
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                    />
                  </label>
                  <motion.button
                    className="btn-primary full"
                    whileHover={{ scale: checkoutLoading ? 1 : 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    disabled={checkoutLoading || !user || items.length === 0}
                    onClick={handleCheckout}
                  >
                    {checkoutLoading ? 'Placing order…' : user ? 'Checkout' : 'Sign in to checkout'}
                  </motion.button>
                </div>
              </>
            )}
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  )
}
