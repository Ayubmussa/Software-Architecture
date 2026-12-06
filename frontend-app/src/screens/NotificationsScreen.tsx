import { motion } from 'framer-motion'

import type { Shop } from '../hooks/useShop'

export default function NotificationsScreen({ shop }: { shop: Shop }) {
  const {
    notificationFilter,
    setNotificationFilter,
    unreadNotifications,
    unreadByKind,
    filteredNotifications,
    markNotificationRead,
    clearNotifications,
  } = shop
  return (
    <motion.section
      key="notifications"
      className="panel catalog-panel"
      initial={{ opacity: 0, scale: 0.98, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98, y: -20 }}
      transition={{ duration: 0.35 }}
    >
      <div className="catalog-header">
        <h2>Notification center</h2>
        <p>Your in-app updates from shopping and account activity.</p>
      </div>
      <div className="notification-filters">
        {(['all', 'orders', 'wishlist', 'reviews', 'account'] as const).map((kind) => (
          <button
            key={kind}
            type="button"
            className={notificationFilter === kind ? 'is-active' : ''}
            onClick={() => setNotificationFilter(kind)}
          >
            {kind}
            {kind === 'all'
              ? unreadNotifications > 0 ? ` (${unreadNotifications})` : ''
              : unreadByKind[kind] > 0 ? ` (${unreadByKind[kind]})` : ''}
          </button>
        ))}
      </div>
      <div className="notification-actions">
        <button type="button" className="btn-ghost" onClick={() => clearNotifications('filtered')}>
          Clear filtered
        </button>
        <button type="button" className="btn-danger" onClick={() => clearNotifications('all')}>
          Clear all
        </button>
      </div>
      {filteredNotifications.length === 0 ? (
        <p className="catalog-empty">No notifications yet.</p>
      ) : (
        <div className="review-list">
          {filteredNotifications.map((note) => (
            <div key={note.id} className={`review-item ${note.read ? 'is-read' : ''}`}>
              <div>
                <strong>{note.message}</strong>
              </div>
              <div>
                <span className="badge subtle">{note.kind}</span> · {new Date(note.createdAt).toLocaleString()}
              </div>
              {!note.read && (
                <div className="review-actions">
                  <button type="button" className="btn-secondary" onClick={() => markNotificationRead(note.id)}>
                    Mark as read
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </motion.section>
  )
}
