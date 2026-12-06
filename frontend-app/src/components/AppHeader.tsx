
import type { Shop } from '../hooks/useShop'

export default function AppHeader({ shop }: { shop: Shop }) {
  const {
    screen,
    setScreen,
    user,
    logout,
    currentScreenLabel,
    unreadNotifications,
  } = shop
  return (
  <header className="app-header">
    <div className="logo-stack">
      <div className="logo-glow">MultiShop</div>
      <div className="logo-sub">microservices commerce</div>
    </div>
    <div className="app-context-pill">{currentScreenLabel[screen]}</div>
    <nav className="nav-links">
      <button className={screen === 'landing' ? 'is-active' : ''} onClick={() => setScreen('landing')}>
        <span className="nav-dot" /> Home
      </button>
      <button className={screen === 'catalog' ? 'is-active' : ''} onClick={() => setScreen('catalog')}>
        <span className="nav-dot" /> Explore
      </button>
      {user ? (
        <>
          <span className="user-pill">Hi, {user.name}</span>
          <button className={screen === 'orders' ? 'is-active' : ''} onClick={() => setScreen('orders')}>
            <span className="nav-dot" /> My orders
          </button>
          <button className={screen === 'profile' ? 'is-active' : ''} onClick={() => setScreen('profile')}>
            <span className="nav-dot" /> Profile
          </button>
          <button className={screen === 'wishlist' ? 'is-active' : ''} onClick={() => setScreen('wishlist')}>
            <span className="nav-dot" /> Wishlist
          </button>
          <button className={screen === 'notifications' ? 'is-active' : ''} onClick={() => setScreen('notifications')}>
            <span className="nav-dot" /> Notifications {unreadNotifications > 0 ? `(${unreadNotifications})` : ''}
          </button>
          {user.role === 'admin' && (
            <button className={screen === 'admin' ? 'is-active' : ''} onClick={() => setScreen('admin')}>
              <span className="nav-dot" /> Admin
            </button>
          )}
          <button onClick={logout}>Logout</button>
        </>
      ) : (
        <button className={screen === 'auth' ? 'is-active' : ''} onClick={() => setScreen('auth')}>
          <span className="nav-dot" /> Sign in
        </button>
      )}
    </nav>
  </header>
  )
}
