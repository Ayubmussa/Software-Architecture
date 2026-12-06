import './App.css'
import { AnimatePresence } from 'framer-motion'
import { useShop } from './hooks/useShop'
import AppHeader from './components/AppHeader'
import LandingScreen from './screens/LandingScreen'
import AuthScreen from './screens/AuthScreen'
import CatalogScreen from './screens/CatalogScreen'
import WishlistScreen from './screens/WishlistScreen'
import NotificationsScreen from './screens/NotificationsScreen'
import OrdersScreen from './screens/OrdersScreen'
import AdminScreen from './screens/AdminScreen'
import ProfileScreen from './screens/ProfileScreen'

function App() {
  const shop = useShop()
  const { screen, apiError, setApiError, user } = shop

  return (
    <div className="app-shell">
      {apiError && (
        <div className="toast-error" role="alert">
          {apiError}
          <button type="button" onClick={() => setApiError(null)} aria-label="Dismiss">×</button>
        </div>
      )}
      <div className="hero-bg" />
      <AppHeader shop={shop} />

      <main className="app-main">
        <AnimatePresence mode="wait">
          {screen === 'landing' && <LandingScreen key="landing" shop={shop} />}
          {screen === 'auth' && <AuthScreen key="auth" shop={shop} />}
          {screen === 'catalog' && <CatalogScreen key="catalog" shop={shop} />}
          {screen === 'wishlist' && <WishlistScreen key="wishlist" shop={shop} />}
          {screen === 'notifications' && <NotificationsScreen key="notifications" shop={shop} />}
          {screen === 'orders' && <OrdersScreen key="orders" shop={shop} />}
          {screen === 'admin' && <AdminScreen key="admin" shop={shop} />}
          {screen === 'profile' && user && <ProfileScreen key="profile" shop={shop} />}
        </AnimatePresence>
      </main>
    </div>
  )
}

export default App
