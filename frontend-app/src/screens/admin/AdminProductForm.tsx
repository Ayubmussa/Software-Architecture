import { AnimatePresence, motion } from 'framer-motion'
import type { Shop } from '../../hooks/useShop'

export default function AdminProductForm({ shop }: { shop: Shop }) {
  const {
    adminFormOpen,
    setAdminFormOpen,
    adminFormSaving,
    adminReviewEdit,
    setAdminReviewEdit,
    adminFormData,
    setAdminFormData,
    handleAdminSubmit,
    handleAdminReviewSave,
  } = shop
  return (
    <>
    <AnimatePresence>
      {adminFormOpen !== null && (
        <motion.div
          className="product-detail-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setAdminFormOpen(null)}
        >
          <motion.form
            className="admin-form-modal"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleAdminSubmit}
          >
            <h3>{adminFormOpen === 'create' ? 'New product' : 'Edit product'}</h3>
            <label className="field">
              <span>Name</span>
              <input
                value={adminFormData.name}
                onChange={(e) => setAdminFormData((d) => ({ ...d, name: e.target.value }))}
                required
              />
            </label>
            <label className="field">
              <span>Description</span>
              <input
                value={adminFormData.description}
                onChange={(e) => setAdminFormData((d) => ({ ...d, description: e.target.value }))}
              />
            </label>
            <label className="field">
              <span>Category</span>
              <input
                value={adminFormData.category}
                onChange={(e) => setAdminFormData((d) => ({ ...d, category: e.target.value }))}
              />
            </label>
            <label className="field">
              <span>Price</span>
              <input
                type="number"
                step="0.01"
                min="0"
                value={adminFormData.price}
                onChange={(e) => setAdminFormData((d) => ({ ...d, price: e.target.value }))}
                required
              />
            </label>
            <label className="field">
              <span>Stock</span>
              <input
                type="number"
                min="0"
                value={adminFormData.stock}
                onChange={(e) => setAdminFormData((d) => ({ ...d, stock: e.target.value }))}
                required
              />
            </label>
            <label className="field">
              <span>Image URL</span>
              <input
                value={adminFormData.image_url}
                onChange={(e) => setAdminFormData((d) => ({ ...d, image_url: e.target.value }))}
                placeholder="https://..."
              />
            </label>
            <div className="admin-form-actions">
              <button type="button" className="btn-secondary" onClick={() => setAdminFormOpen(null)}>
                Cancel
              </button>
              <motion.button
                type="submit"
                className="btn-primary"
                disabled={adminFormSaving}
                whileHover={{ scale: adminFormSaving ? 1 : 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {adminFormSaving ? 'Saving…' : adminFormOpen === 'create' ? 'Create' : 'Save'}
              </motion.button>
            </div>
          </motion.form>
        </motion.div>
      )}
      {adminReviewEdit !== null && (
        <motion.div
          className="product-detail-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setAdminReviewEdit(null)}
        >
          <motion.form
            className="admin-form-modal"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleAdminReviewSave}
          >
            <h3>Edit review #{adminReviewEdit.id}</h3>
            <label className="field">
              <span>Author</span>
              <input
                value={adminReviewEdit.author_name}
                onChange={(e) => setAdminReviewEdit((d) => d ? { ...d, author_name: e.target.value } : d)}
                required
              />
            </label>
            <label className="field">
              <span>Rating</span>
              <input
                type="number"
                min={1}
                max={5}
                value={adminReviewEdit.rating}
                onChange={(e) => setAdminReviewEdit((d) => d ? { ...d, rating: Number(e.target.value) } : d)}
                required
              />
            </label>
            <label className="field">
              <span>Comment</span>
              <input
                value={adminReviewEdit.comment}
                onChange={(e) => setAdminReviewEdit((d) => d ? { ...d, comment: e.target.value } : d)}
              />
            </label>
            <div className="admin-form-actions">
              <button type="button" className="btn-secondary" onClick={() => setAdminReviewEdit(null)}>
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                Save review
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
    </>
  )
}
