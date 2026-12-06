import { motion } from 'framer-motion'

import type { Shop } from '../hooks/useShop'

export default function LandingScreen({ shop }: { shop: Shop }) {
  const {
    setScreen,
    products,
    productsLoading,
    setCartOpen,
    recommendedProducts,
    recentlyViewedProducts,
    user,
    addToCart,
    openProduct,
  } = shop
  return (
    <motion.section
      key="landing"
      className="landing-v2"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
    >
      <div className="landing-v2-bg">
        <motion.div
          className="landing-v2-blob blob-a"
          animate={{ scale: [1, 1.2, 1], rotate: [0, 180, 360] }}
          transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div
          className="landing-v2-blob blob-b"
          animate={{ scale: [1.2, 1, 1.2], rotate: [360, 180, 0] }}
          transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div
          className="landing-v2-blob blob-c"
          animate={{ scale: [1, 1.3, 1], x: [0, 100, 0], y: [0, -80, 0] }}
          transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
        />
      </div>

      <div className="landing-v2-hero">
        <motion.span
          className="landing-v2-badge"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          New architecture-driven storefront
        </motion.span>
        <motion.h1
          className="landing-v2-title"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          Elevate your commerce with <span className="accent">microservices at scale</span>
        </motion.h1>
        <motion.p
          className="landing-v2-subtitle"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          A modern e-commerce platform powered by Node.js auth, FastAPI products, Spring Boot
          orders, and a secure API gateway, wrapped in an animated React experience.
        </motion.p>
        <motion.div
          className="landing-v2-actions"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          <motion.button
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.97 }}
            className="btn-primary"
            onClick={() => setScreen('catalog')}
          >
            Shop now
          </motion.button>
          {!user && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              className="btn-ghost"
              onClick={() => setScreen('auth')}
            >
              Sign in
            </motion.button>
          )}
        </motion.div>

        <div className="landing-v2-stats">
          {[
            { value: '3', label: 'Core Services' },
            { value: '5+', label: 'Tech Stacks' },
            { value: `${products?.length ?? 0}`, label: 'Products Live' },
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              className="landing-v2-stat"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + index * 0.07 }}
            >
              <div className="landing-v2-stat-value">{stat.value}</div>
              <div className="landing-v2-stat-label">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </div>

      <section className="landing-v2-featured">
        <div className="landing-v2-featured-head">
          <h2>Featured products</h2>
          <button type="button" className="btn-ghost" onClick={() => setScreen('catalog')}>
            View catalog
          </button>
        </div>
        <div className="landing-v2-grid">
          {(products ?? []).slice(0, 8).map((p, idx) => (
            <motion.article
              key={p.id}
              className="landing-v2-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 * idx }}
              whileHover={{ y: -4, boxShadow: '0 18px 50px rgba(15, 23, 42, 0.8)' }}
            >
              <div className="landing-v2-card-img-wrap" onClick={() => openProduct(p.id)}>
                {p.image_url ? (
                  <img src={p.image_url} alt={p.name} className="landing-v2-card-img" />
                ) : (
                  <div className="landing-v2-card-placeholder">{p.category ?? 'Product'}</div>
                )}
              </div>
              <div className="landing-v2-card-body">
                <div className="landing-v2-card-title-row">
                  <h3>{p.name}</h3>
                  <span>${p.price.toFixed(2)}</span>
                </div>
                <p>{p.description || 'Premium product ready for checkout.'}</p>
                <div className="landing-v2-card-meta">
                  <span>{p.category || 'General'}</span>
                  <span>{p.stock} in stock</span>
                  <span>{p.rating_count ? `★ ${p.rating_avg?.toFixed(1)} (${p.rating_count})` : 'No ratings yet'}</span>
                </div>
                <button
                  type="button"
                  className="btn-primary"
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
          {!productsLoading && (!products || products.length === 0) && (
            <p className="catalog-empty">No products yet. Open catalog and add the first one.</p>
          )}
        </div>
      </section>
      <section className="landing-v2-featured">
        <div className="landing-v2-featured-head">
          <h2>Recommended for you</h2>
        </div>
        {recommendedProducts.length === 0 ? (
          <p className="catalog-empty">Recommendations will appear as you browse and save products.</p>
        ) : (
          <div className="landing-v2-grid">
            {recommendedProducts.map((p) => (
              <motion.article
                key={`rec-${p.id}`}
                className="landing-v2-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -4, boxShadow: '0 18px 50px rgba(15, 23, 42, 0.8)' }}
              >
                <div className="landing-v2-card-img-wrap" onClick={() => openProduct(p.id)}>
                  {p.image_url ? (
                    <img src={p.image_url} alt={p.name} className="landing-v2-card-img" />
                  ) : (
                    <div className="landing-v2-card-placeholder">{p.category ?? 'Product'}</div>
                  )}
                </div>
                <div className="landing-v2-card-body">
                  <div className="landing-v2-card-title-row">
                    <h3>{p.name}</h3>
                    <span>${p.price.toFixed(2)}</span>
                  </div>
                  <div className="landing-v2-card-meta">
                    <span>{p.category || 'General'}</span>
                    <span>{p.stock} in stock</span>
                    <span>{p.rating_count ? `★ ${p.rating_avg?.toFixed(1)} (${p.rating_count})` : 'No ratings yet'}</span>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </section>
      <section className="landing-v2-featured">
        <div className="landing-v2-featured-head">
          <h2>Recently viewed</h2>
        </div>
        {recentlyViewedProducts.length === 0 ? (
          <p className="catalog-empty">Open products to build your personalized home feed.</p>
        ) : (
          <div className="landing-v2-grid">
            {recentlyViewedProducts.slice(0, 8).map((p) => (
              <article key={`recent-${p.id}`} className="landing-v2-card">
                <div className="landing-v2-card-img-wrap" onClick={() => openProduct(p.id)}>
                  {p.image_url ? (
                    <img src={p.image_url} alt={p.name} className="landing-v2-card-img" />
                  ) : (
                    <div className="landing-v2-card-placeholder">{p.category ?? 'Product'}</div>
                  )}
                </div>
                <div className="landing-v2-card-body">
                  <div className="landing-v2-card-title-row">
                    <h3>{p.name}</h3>
                    <span>${p.price.toFixed(2)}</span>
                  </div>
                  <div className="landing-v2-card-meta">
                    <span>{p.category || 'General'}</span>
                    <span>{p.rating_count ? `★ ${p.rating_avg?.toFixed(1)}` : 'No ratings yet'}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </motion.section>
  )
}
