import { motion } from 'framer-motion'

import type { Shop } from '../hooks/useShop'

export default function ProfileScreen({ shop }: { shop: Shop }) {
  const {
    profileSaving,
    profileMessage,
    user,
    handleProfileSubmit,
  } = shop
  if (!user) return null
  return (
    <motion.section
      key="profile"
      className="panel catalog-panel"
      initial={{ opacity: 0, scale: 0.98, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98, y: -20 }}
      transition={{ duration: 0.35 }}
    >
      <div className="catalog-header">
        <h2>Profile</h2>
        <p>Update your name and email.</p>
      </div>
      <motion.form
        className="auth-form"
        onSubmit={handleProfileSubmit}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <label className="field">
          <span>Name</span>
          <input
            name="name"
            type="text"
            defaultValue={user.name}
            placeholder="Your name"
            required
          />
        </label>
        <label className="field">
          <span>Email</span>
          <input
            name="email"
            type="email"
            defaultValue={user.email}
            placeholder="you@example.com"
            required
          />
        </label>
        {profileMessage && (
          <p className={profileMessage.startsWith('Profile') ? 'profile-success' : 'profile-error'}>
            {profileMessage}
          </p>
        )}
        <motion.button
          type="submit"
          className="btn-primary full"
          disabled={profileSaving}
          whileHover={{ scale: profileSaving ? 1 : 1.02, y: -1 }}
          whileTap={{ scale: 0.98 }}
        >
          {profileSaving ? 'Saving…' : 'Save profile'}
        </motion.button>
      </motion.form>
    </motion.section>
  )
}
