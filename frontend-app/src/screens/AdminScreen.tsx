import { motion } from 'framer-motion'
import type { Shop } from '../hooks/useShop'
import AdminOrders from './admin/AdminOrders'
import AdminUsers from './admin/AdminUsers'
import AdminReviews from './admin/AdminReviews'
import AdminPromotions from './admin/AdminPromotions'
import AdminAnalytics from './admin/AdminAnalytics'
import AdminOps from './admin/AdminOps'
import AdminProducts from './admin/AdminProducts'
import AdminProductForm from './admin/AdminProductForm'

export default function AdminScreen({ shop }: { shop: Shop }) {
  const {
    adminTab,
    setAdminTab,
    openAdminForm,
  } = shop
  return (
    <motion.section
      key="admin"
      className="panel catalog-panel admin-panel"
      initial={{ opacity: 0, scale: 0.98, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98, y: -20 }}
      transition={{ duration: 0.35 }}
    >
      <div className="catalog-header admin-header">
        <h2>Admin</h2>
        <div className="admin-tabs">
          <button
            type="button"
            className={adminTab === 'products' ? 'active' : ''}
            onClick={() => setAdminTab('products')}
          >
            Products
          </button>
          <button
            type="button"
            className={adminTab === 'orders' ? 'active' : ''}
            onClick={() => setAdminTab('orders')}
          >
            Orders
          </button>
          <button type="button" className={adminTab === 'users' ? 'active' : ''} onClick={() => setAdminTab('users')}>
            Users
          </button>
          <button type="button" className={adminTab === 'reviews' ? 'active' : ''} onClick={() => setAdminTab('reviews')}>
            Reviews
          </button>
          <button type="button" className={adminTab === 'promotions' ? 'active' : ''} onClick={() => setAdminTab('promotions')}>
            Promotions
          </button>
          <button type="button" className={adminTab === 'analytics' ? 'active' : ''} onClick={() => setAdminTab('analytics')}>
            Analytics
          </button>
          <button type="button" className={adminTab === 'ops' ? 'active' : ''} onClick={() => setAdminTab('ops')}>
            Ops
          </button>
        </div>
        {adminTab === 'products' && (
          <motion.button
            type="button"
            className="btn-primary"
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => openAdminForm()}
          >
            Add product
          </motion.button>
        )}
      </div>
      {adminTab === 'orders' && <AdminOrders shop={shop} />}
      {adminTab === 'users' && <AdminUsers shop={shop} />}
      {adminTab === 'reviews' && <AdminReviews shop={shop} />}
      {adminTab === 'promotions' && <AdminPromotions shop={shop} />}
      {adminTab === 'analytics' && <AdminAnalytics shop={shop} />}
      {adminTab === 'ops' && <AdminOps shop={shop} />}
      <AdminProducts shop={shop} />
      <AdminProductForm shop={shop} />
    </motion.section>
  )
}
