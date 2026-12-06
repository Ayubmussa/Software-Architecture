import { AnimatePresence, motion } from 'framer-motion'

import type { Shop } from '../hooks/useShop'

export default function AuthScreen({ shop }: { shop: Shop }) {
  const {
    authMode,
    setAuthMode,
    loading,
    handleLogin,
    handleRegister,
  } = shop
  return (
    <motion.section
      key="auth"
      className="panel auth-panel"
      initial={{ opacity: 0, scale: 0.95, y: 30 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: 20 }}
      transition={{ duration: 0.35 }}
    >
      <div className="auth-header">
        <h2>{authMode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
        <p>
          {authMode === 'login'
            ? 'Sign in with the credentials stored in the Node.js user service.'
            : 'Register a new account powered by the Node.js user service.'}
        </p>
      </div>

      <div className="auth-tabs">
        <button
          type="button"
          className={authMode === 'login' ? 'active' : ''}
          onClick={() => setAuthMode('login')}
        >
          Login
        </button>
        <button
          type="button"
          className={authMode === 'register' ? 'active' : ''}
          onClick={() => setAuthMode('register')}
        >
          Register
        </button>
      </div>

      <AnimatePresence mode="wait">
        {authMode === 'login' ? (
          <motion.form
            key="login-form"
            className="auth-form"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.3 }}
            onSubmit={handleLogin}
          >
            <label className="field">
              <span>Email</span>
              <input name="email" type="email" placeholder="you@example.com" required />
            </label>
            <label className="field">
              <span>Password</span>
              <input name="password" type="password" placeholder="••••••••" autoComplete="current-password" required />
            </label>
            <motion.button
              type="submit"
              className="btn-primary full"
              whileHover={{ scale: loading ? 1 : 1.02, y: loading ? 0 : -1 }}
              whileTap={{ scale: 0.97 }}
              disabled={loading}
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </motion.button>
          </motion.form>
        ) : (
          <motion.form
            key="register-form"
            className="auth-form"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.3 }}
            onSubmit={handleRegister}
          >
            <label className="field">
              <span>Name</span>
              <input name="name" type="text" placeholder="Jane Doe" required />
            </label>
            <label className="field">
              <span>Email</span>
              <input name="email" type="email" placeholder="you@example.com" required />
            </label>
            <label className="field">
              <span>Password</span>
              <input name="password" type="password" placeholder="Choose a strong password" autoComplete="new-password" required />
            </label>
            <motion.button
              type="submit"
              className="btn-primary full"
              whileHover={{ scale: loading ? 1 : 1.02, y: loading ? 0 : -1 }}
              whileTap={{ scale: 0.97 }}
              disabled={loading}
            >
              {loading ? 'Creating account…' : 'Create account'}
            </motion.button>
          </motion.form>
        )}
      </AnimatePresence>
    </motion.section>
  )
}
