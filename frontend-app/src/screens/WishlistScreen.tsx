import { motion } from 'framer-motion'

import type { Shop } from '../hooks/useShop'

export default function WishlistScreen({ shop }: { shop: Shop }) {
  const {
    setCartOpen,
    wishlistProducts,
    addToCart,
    openProduct,
    toggleWishlist,
  } = shop
  return (
    <motion.section
      key="wishlist"
      className="panel catalog-panel"
      initial={{ opacity: 0, scale: 0.98, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98, y: -20 }}
      transition={{ duration: 0.35 }}
    >
      <div className="catalog-header">
        <h2>My wishlist</h2>
        <p>Products you saved for later.</p>
      </div>
      {wishlistProducts.length === 0 ? (
        <p className="catalog-empty">No saved products yet.</p>
      ) : (
        <div className="catalog-grid">
          {wishlistProducts.map((p) => (
            <motion.article
              key={p.id}
              className="product-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -4, boxShadow: '0 18px 50px rgba(15,23,42,0.8)' }}
            >
              <div className="product-card-clickable" onClick={() => openProduct(p.id)} role="button" tabIndex={0}>
                {p.image_url && <img src={p.image_url} alt="" className="product-card-img" />}
                <div className="product-title-row">
                  <h3>{p.name}</h3>
                  <span className="product-price">${p.price.toFixed(2)}</span>
                </div>
                {p.description && <p className="product-desc">{p.description}</p>}
              </div>
              <div className="product-card-actions">
                <button className="btn-secondary" type="button" onClick={() => toggleWishlist(p.id)}>Remove</button>
                <button
                  className="btn-primary"
                  type="button"
                  onClick={() => {
                    addToCart(p)
                    setCartOpen(true)
                  }}
                >
                  Add to cart
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </motion.section>
  )
}
