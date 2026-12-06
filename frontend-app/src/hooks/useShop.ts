import type { FormEvent } from 'react'
import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useCart } from '../hooks/useCart'
import { fetchProducts, fetchProductsPage, fetchCategories, fetchProduct, fetchRecommendations, fetchProductReviews, fetchProductReviewsMeta, createProductReview, updateProductReview, deleteProductReview, markReviewHelpful, createProduct, updateProduct, deleteProduct, type Product, type ProductReview, type ProductCreatePayload, type ProductUpdatePayload } from '../api/products'
import { addWishlistItem, getWishlist, removeWishlistItem } from '../api/wishlist'
import {
  createOrder,
  createPaymentIntent,
  confirmPayment,
  getOrdersForUser,
  getAllOrders,
  type OrderResponse,
} from '../api/orders'
import {
  adminListUsers,
  adminUpdateUser,
  adminDeleteUser,
  adminListReviews,
  adminDeleteReview,
  adminUpdateReview,
  adminListPromotions,
  adminCreatePromotion,
  adminUpdateShipment,
  adminOpsOverview,
  adminOrderAnalytics,
  adminAuditLogs,
  type AdminUser,
  type AdminAuditLog,
  type OrderAnalytics,
  type PromotionRule,
} from '../api/admin'

import { type Screen, type NotificationKind, type ApiErrorShape, getApiErrorMessage, type OpsOverview } from '../lib/shop'

export function useShop() {
  const [screen, setScreen] = useState<Screen>('landing')
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login')
  const { user, token, loading, login, register, updateProfile, logout } = useAuth()
  const { items, total, addToCart, removeFromCart, clearCart } = useCart()
  const [products, setProducts] = useState<Product[] | null>(null)
  const [productsLoading, setProductsLoading] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [checkoutLoading, setCheckoutLoading] = useState(false)
  const [checkoutMessage, setCheckoutMessage] = useState<string | null>(null)
  const [couponCode, setCouponCode] = useState('')
  const [shippingAddress, setShippingAddress] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [wishlistIds, setWishlistIds] = useState<number[]>([])
  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([])
  const [recommendedProducts, setRecommendedProducts] = useState<Product[]>([])
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([])
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<number[]>([])
  const [recentlyViewedProducts, setRecentlyViewedProducts] = useState<Product[]>([])
  const [notifications, setNotifications] = useState<Array<{ id: string; message: string; createdAt: string; read: boolean; kind: NotificationKind }>>([])
  const [notificationFilter, setNotificationFilter] = useState<'all' | NotificationKind>('all')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [minPrice, setMinPrice] = useState<string>('')
  const [maxPrice, setMaxPrice] = useState<string>('')
  const [inStockOnly, setInStockOnly] = useState(false)
  const [categories, setCategories] = useState<string[]>([])
  const [productPage, setProductPage] = useState(1)
  const [productTotal, setProductTotal] = useState(0)
  const [orders, setOrders] = useState<OrderResponse[] | null>(null)
  const [ordersLoading, setOrdersLoading] = useState(false)
  const [orderProductNames, setOrderProductNames] = useState<Record<number, string>>({})
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null)
  const [productDetail, setProductDetail] = useState<Product | null>(null)
  const [productDetailLoading, setProductDetailLoading] = useState(false)
  const [productReviews, setProductReviews] = useState<ProductReview[]>([])
  const [reviewSort, setReviewSort] = useState<'newest' | 'highest' | 'lowest' | 'helpful'>('newest')
  const [reviewHasMore, setReviewHasMore] = useState(false)
  const [reviewLoading, setReviewLoading] = useState(false)
  const [reviewHelpfulBusyId, setReviewHelpfulBusyId] = useState<number | null>(null)
  const [reviewTotalCount, setReviewTotalCount] = useState(0)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  const [reviewSubmitting, setReviewSubmitting] = useState(false)
  const [reviewEditingId, setReviewEditingId] = useState<number | null>(null)
  const [adminProducts, setAdminProducts] = useState<Product[]>([])
  const [adminProductsLoading, setAdminProductsLoading] = useState(false)
  const [adminFormOpen, setAdminFormOpen] = useState<'create' | number | null>(null)
  const [adminFormSaving, setAdminFormSaving] = useState(false)
  const [adminTab, setAdminTab] = useState<'products' | 'orders' | 'users' | 'reviews' | 'promotions' | 'analytics' | 'ops'>('products')
  const [orderAnalytics, setOrderAnalytics] = useState<OrderAnalytics | null>(null)
  const [orderAnalyticsLoading, setOrderAnalyticsLoading] = useState(false)
  const [orderAnalyticsWindow, setOrderAnalyticsWindow] = useState<7 | 14 | 30 | 90>(30)
  const [allOrders, setAllOrders] = useState<OrderResponse[]>([])
  const [allOrdersLoading, setAllOrdersLoading] = useState(false)
  const [adminOrdersPage, setAdminOrdersPage] = useState(1)
  const [adminOrdersTotal, setAdminOrdersTotal] = useState(0)
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([])
  const [adminUsersLoading, setAdminUsersLoading] = useState(false)
  const [adminUsersQuery, setAdminUsersQuery] = useState('')
  const [adminUsersPage, setAdminUsersPage] = useState(1)
  const [adminUsersTotal, setAdminUsersTotal] = useState(0)
  const [adminReviews, setAdminReviews] = useState<ProductReview[]>([])
  const [adminReviewsLoading, setAdminReviewsLoading] = useState(false)
  const [adminReviewsQuery, setAdminReviewsQuery] = useState('')
  const [adminReviewsPage, setAdminReviewsPage] = useState(1)
  const [adminReviewsTotal, setAdminReviewsTotal] = useState(0)
  const [adminReviewEdit, setAdminReviewEdit] = useState<{ id: number; product_id: number; author_name: string; rating: number; comment: string } | null>(null)
  const [adminPromotions, setAdminPromotions] = useState<PromotionRule[]>([])
  const [adminPromotionsLoading, setAdminPromotionsLoading] = useState(false)
  const [adminPromotionsPage, setAdminPromotionsPage] = useState(1)
  const [newPromotion, setNewPromotion] = useState({
    code: '',
    percentOff: '10',
    minBasketAmount: '0',
    maxUses: '',
    expiresAt: '',
    categoryScope: '',
  })
  const [opsOverview, setOpsOverview] = useState<OpsOverview>(null)
  const [adminAuditEntries, setAdminAuditEntries] = useState<AdminAuditLog[]>([])
  const [adminAuditLoading, setAdminAuditLoading] = useState(false)
  const [adminAuditQuery, setAdminAuditQuery] = useState('')
  const [adminAuditPage, setAdminAuditPage] = useState(1)
  const [adminAuditTotal, setAdminAuditTotal] = useState(0)
  const [adminProductsPage, setAdminProductsPage] = useState(1)
  const [adminProductsTotal, setAdminProductsTotal] = useState(0)
  const [shipmentDrafts, setShipmentDrafts] = useState<Record<number, { trackingId: string; status: 'SHIPPED' | 'DELIVERED' }>>({})
  const [adminFormData, setAdminFormData] = useState({ name: '', description: '', category: '', price: '', stock: '0', image_url: '' })
  const [profileSaving, setProfileSaving] = useState(false)
  const [profileMessage, setProfileMessage] = useState<string | null>(null)
  const [apiError, setApiError] = useState<string | null>(null)
  const currentScreenLabel: Record<Screen, string> = {
    landing: 'Landing',
    auth: 'Authentication',
    catalog: 'Catalog',
    wishlist: 'Wishlist',
    notifications: 'Notifications',
    orders: 'Orders',
    admin: 'Admin',
    profile: 'Profile',
  }

  const CATALOG_PAGE_SIZE = 12
  const ADMIN_PAGE_SIZE = 25
  const AUDIT_PAGE_SIZE = 20
  const pagedAdminPromotions = adminPromotions.slice(
    (adminPromotionsPage - 1) * ADMIN_PAGE_SIZE,
    adminPromotionsPage * ADMIN_PAGE_SIZE
  )

  async function loadProducts(page = productPage) {
    setProductsLoading(true)
    setApiError(null)
    try {
      const data = await fetchProductsPage({
        q: searchQuery || undefined,
        category: categoryFilter || undefined,
        min_price: minPrice !== '' ? Number(minPrice) : undefined,
        max_price: maxPrice !== '' ? Number(maxPrice) : undefined,
        in_stock_only: inStockOnly || undefined,
        skip: (page - 1) * CATALOG_PAGE_SIZE,
        limit: CATALOG_PAGE_SIZE,
      })
      setProducts(data.items)
      setProductTotal(data.total)
    } catch (err) {
      setApiError(getApiErrorMessage(err, 'Failed to load products'))
    } finally {
      setProductsLoading(false)
    }
  }

  const unreadNotifications = notifications.filter((n) => !n.read).length
  const unreadByKind: Record<NotificationKind, number> = {
    orders: notifications.filter((n) => !n.read && n.kind === 'orders').length,
    wishlist: notifications.filter((n) => !n.read && n.kind === 'wishlist').length,
    reviews: notifications.filter((n) => !n.read && n.kind === 'reviews').length,
    account: notifications.filter((n) => !n.read && n.kind === 'account').length,
  }
  const filteredNotifications =
    notificationFilter === 'all'
      ? notifications
      : notifications.filter((n) => n.kind === notificationFilter)

  function pushNotification(message: string, kind: NotificationKind) {
    const entry = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      message,
      createdAt: new Date().toISOString(),
      read: false,
      kind,
    }
    setNotifications((prev) => [entry, ...prev].slice(0, 40))
  }

  function openProduct(productId: number) {
    setSelectedProductId(productId)
    setRecentlyViewedIds((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 12))
  }

  function markNotificationRead(id: string) {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
  }

  function clearNotifications(scope: 'all' | 'filtered') {
    if (scope === 'all') {
      setNotifications([])
      return
    }
    if (notificationFilter === 'all') {
      setNotifications([])
      return
    }
    setNotifications((prev) => prev.filter((n) => n.kind !== notificationFilter))
  }

  async function loadProductReviewsPage(productId: number, append: boolean) {
    setReviewLoading(true)
    try {
      const nextSkip = append ? productReviews.length : 0
      const pageSize = 5
      const [page, meta] = await Promise.all([
        fetchProductReviews(productId, { skip: nextSkip, limit: pageSize, sort: reviewSort }, token),
        fetchProductReviewsMeta(productId),
      ])
      setReviewTotalCount(meta.totalCount)
      setProductReviews((prev) => (append ? [...prev, ...page] : page))
      const shown = (append ? productReviews.length : 0) + page.length
      setReviewHasMore(shown < meta.totalCount)
    } catch {
      if (!append) setProductReviews([])
      setReviewHasMore(false)
      if (!append) setReviewTotalCount(0)
    } finally {
      setReviewLoading(false)
    }
  }

  useEffect(() => {
    if (screen !== 'catalog') return
    fetchCategories().then(setCategories)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load on catalog mount only
  }, [screen])

  useEffect(() => {
    if (screen !== 'catalog') return
    // Debounce so typing in the search/price boxes doesn't fire a request per keystroke.
    const handle = setTimeout(() => {
      loadProducts(productPage)
    }, 300)
    return () => clearTimeout(handle)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional: re-run when any filter changes
  }, [screen, searchQuery, categoryFilter, minPrice, maxPrice, inStockOnly, productPage])

  useEffect(() => {
    if (screen !== 'landing') return
    if (products && products.length > 0) return
    fetchProducts({ limit: 16 })
      .then(setProducts)
      .catch(() => {})
  }, [screen, products])

  useEffect(() => {
    if (screen !== 'landing' && screen !== 'catalog') return
    fetchRecommendations({ wishlist_ids: wishlistIds, limit: 8 })
      .then(setRecommendedProducts)
      .catch(() => setRecommendedProducts([]))
  }, [screen, wishlistIds])

  useEffect(() => {
    if (!token) {
      setWishlistIds([])
      setWishlistProducts([])
      return
    }
    getWishlist(token)
      .then((ids) => setWishlistIds(ids))
      .catch(() => setWishlistIds([]))
  }, [token])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const raw = window.localStorage.getItem('multishop.notifications')
    if (!raw) return
    try {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        setNotifications(parsed.map((n) => ({ ...n, kind: n.kind ?? 'account' })))
      }
    } catch {
      // ignore invalid localStorage
    }
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return
    window.localStorage.setItem('multishop.notifications', JSON.stringify(notifications))
  }, [notifications])

  useEffect(() => {
    if (recentlyViewedIds.length === 0) {
      setRecentlyViewedProducts([])
      return
    }
    fetchProducts({ ids: recentlyViewedIds, limit: 50 })
      .then((data) => {
        const byId = new Map(data.map((p) => [p.id, p]))
        setRecentlyViewedProducts(recentlyViewedIds.map((id) => byId.get(id)).filter(Boolean) as Product[])
      })
      .catch(() => setRecentlyViewedProducts([]))
  }, [recentlyViewedIds])

  useEffect(() => {
    if (screen !== 'wishlist') return
    if (wishlistIds.length === 0) {
      setWishlistProducts([])
      return
    }
    fetchProducts({ ids: wishlistIds, limit: 300 })
      .then((data) => setWishlistProducts(data))
      .catch(() => setWishlistProducts([]))
  }, [screen, wishlistIds])

  useEffect(() => {
    if (screen !== 'orders') return
    const userId = user?.orderUserId ?? 1
    setOrdersLoading(true)
    getOrdersForUser(userId, token)
      .then((orderList) => {
        setOrders(orderList)
        const ids = [...new Set(orderList.flatMap((o) => o.items.map((i) => i.productId)))]
        if (ids.length > 0) {
          fetchProducts({ ids, limit: 300 })
            .then((prods) => {
              const map: Record<number, string> = {}
              prods.forEach((p) => { map[p.id] = p.name })
              setOrderProductNames(map)
            })
            .catch(() => {})
        } else {
          setOrderProductNames({})
        }
      })
      .finally(() => setOrdersLoading(false))
  }, [screen, user?.orderUserId, token])

  useEffect(() => {
    if (selectedProductId == null) {
      setProductDetail(null)
      setRelatedProducts([])
      setProductReviews([])
      setReviewHasMore(false)
      setReviewTotalCount(0)
      return
    }
    setProductDetailLoading(true)
    fetchProduct(selectedProductId)
      .then((p) => {
        setProductDetail(p)
        loadProductReviewsPage(p.id, false)
        return fetchRecommendations({ product_id: p.id, wishlist_ids: wishlistIds, limit: 4 })
      })
      .then(setRelatedProducts)
      .catch(() => setProductDetail(null))
      .finally(() => setProductDetailLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- loadProductReviewsPage is recreated each render; sort changes have a dedicated effect
  }, [selectedProductId, wishlistIds])

  useEffect(() => {
    if (!selectedProductId) return
    loadProductReviewsPage(selectedProductId, false)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- refresh reviews when sort changes
  }, [reviewSort])

  useEffect(() => {
    if (screen !== 'notifications') return
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }, [screen])

  async function loadAdminProducts() {
    setAdminProductsLoading(true)
    try {
      const data = await fetchProductsPage({
        skip: (adminProductsPage - 1) * ADMIN_PAGE_SIZE,
        limit: ADMIN_PAGE_SIZE,
      })
      setAdminProducts(data.items)
      setAdminProductsTotal(data.total)
    } finally {
      setAdminProductsLoading(false)
    }
  }

  async function loadAdminUsers() {
    setAdminUsersLoading(true)
    try {
      const data = await adminListUsers(token ?? null, {
        q: adminUsersQuery,
        skip: (adminUsersPage - 1) * ADMIN_PAGE_SIZE,
        limit: ADMIN_PAGE_SIZE,
      })
      setAdminUsers(data.items)
      setAdminUsersTotal(data.total)
    } finally {
      setAdminUsersLoading(false)
    }
  }

  async function loadAdminReviews() {
    setAdminReviewsLoading(true)
    try {
      const data = await adminListReviews(token ?? null, {
        q: adminReviewsQuery,
        skip: (adminReviewsPage - 1) * ADMIN_PAGE_SIZE,
        limit: ADMIN_PAGE_SIZE,
      })
      setAdminReviews(data.items)
      setAdminReviewsTotal(data.total)
    } finally {
      setAdminReviewsLoading(false)
    }
  }

  async function loadAdminPromotions() {
    setAdminPromotionsLoading(true)
    try {
      const data = await adminListPromotions(token ?? null)
      setAdminPromotions(data)
    } finally {
      setAdminPromotionsLoading(false)
    }
  }

  async function loadAdminOrders() {
    if (!token) return
    setAllOrdersLoading(true)
    try {
      const data = await getAllOrders(token, {
        skip: (adminOrdersPage - 1) * ADMIN_PAGE_SIZE,
        limit: ADMIN_PAGE_SIZE,
      })
      setAllOrders(data.items)
      setAdminOrdersTotal(data.total)
    } catch {
      setAllOrders([])
      setAdminOrdersTotal(0)
    } finally {
      setAllOrdersLoading(false)
    }
  }

  async function loadOpsOverview() {
    try {
      const data = await adminOpsOverview(token ?? null)
      setOpsOverview(data)
    } catch {
      setOpsOverview(null)
    }
  }

  async function loadOrderAnalytics(days: number) {
    setOrderAnalyticsLoading(true)
    try {
      const data = await adminOrderAnalytics(token ?? null, { days })
      setOrderAnalytics(data)
    } catch {
      setOrderAnalytics(null)
    } finally {
      setOrderAnalyticsLoading(false)
    }
  }

  async function loadAdminAuditLogs() {
    setAdminAuditLoading(true)
    try {
      const logs = await adminAuditLogs(token ?? null, {
        q: adminAuditQuery,
        skip: (adminAuditPage - 1) * AUDIT_PAGE_SIZE,
        limit: AUDIT_PAGE_SIZE,
      })
      setAdminAuditEntries(logs.items)
      setAdminAuditTotal(logs.total)
    } finally {
      setAdminAuditLoading(false)
    }
  }

  useEffect(() => {
    if (screen !== 'admin') return
    loadAdminProducts()
    fetchCategories().then(setCategories).catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load products when admin page/page changes
  }, [screen, adminProductsPage])

  useEffect(() => {
    if (screen !== 'admin' || !token) return
    if (adminTab === 'orders') {
      loadAdminOrders()
    } else if (adminTab === 'users') {
      loadAdminUsers()
    } else if (adminTab === 'reviews') {
      loadAdminReviews()
    } else if (adminTab === 'promotions') {
      loadAdminPromotions()
    } else if (adminTab === 'analytics') {
      loadOrderAnalytics(orderAnalyticsWindow)
    } else if (adminTab === 'ops') {
      loadOpsOverview()
      loadAdminAuditLogs()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load functions are recreated each render; intentionally re-run only on filter/tab changes
  }, [
    screen,
    adminTab,
    token,
    adminOrdersPage,
    adminUsersQuery,
    adminUsersPage,
    adminReviewsQuery,
    adminReviewsPage,
    adminAuditQuery,
    adminAuditPage,
    orderAnalyticsWindow,
  ])

  function openAdminForm(product?: Product) {
    if (product) {
      setAdminFormOpen(product.id)
      setAdminFormData({
        name: product.name,
        description: product.description ?? '',
        category: product.category ?? '',
        price: String(product.price),
        stock: String(product.stock),
        image_url: product.image_url ?? '',
      })
    } else {
      setAdminFormOpen('create')
      setAdminFormData({ name: '', description: '', category: '', price: '', stock: '0', image_url: '' })
    }
  }

  async function handleAdminSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const payload = {
      name: adminFormData.name.trim(),
      description: adminFormData.description.trim() || null,
      category: adminFormData.category.trim() || null,
      price: Number(adminFormData.price),
      stock: Number(adminFormData.stock),
      image_url: adminFormData.image_url?.trim() || null,
    }
    if (payload.name === '' || Number.isNaN(payload.price) || payload.stock < 0) return
    setAdminFormSaving(true)
    try {
      if (adminFormOpen === 'create') {
        await createProduct(payload as ProductCreatePayload, token)
      } else if (typeof adminFormOpen === 'number') {
        await updateProduct(adminFormOpen, payload as ProductUpdatePayload, token)
      }
      setAdminFormOpen(null)
      await loadAdminProducts()
    } finally {
      setAdminFormSaving(false)
    }
  }

  async function handleAdminDelete(id: number) {
    if (!window.confirm('Delete this product?')) return
    try {
      await deleteProduct(id, token)
      await loadAdminProducts()
      if (adminFormOpen === id) setAdminFormOpen(null)
    } catch {
      // ignore
    }
  }

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const email = String(formData.get('email') || '')
    const password = String(formData.get('password') || '')
    await login(email, password)
    pushNotification(`Welcome back, ${email}.`, 'account')
    setScreen('catalog')
  }

  async function handleRegister(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const name = String(formData.get('name') || '')
    const email = String(formData.get('email') || '')
    const password = String(formData.get('password') || '')
    await register(name, email, password)
    pushNotification(`Account created. Welcome, ${name}.`, 'account')
    setScreen('catalog')
  }

  async function handleCheckout() {
    if (!user || items.length === 0) return
    setCheckoutLoading(true)
    try {
      const order = await createOrder(items, token, couponCode, shippingAddress)
      try {
        const intent = await createPaymentIntent(order.id, token ?? null)
        await confirmPayment(order.id, intent.paymentReference, token ?? null)
      } catch {
        // leave order as pending/requires payment when payment simulation fails
      }
      clearCart()
      setCouponCode('')
      setShippingAddress('')
      const discount = Number(order?.discountAmount || 0)
      setCheckoutMessage(
        discount > 0
          ? `Order placed successfully! Discount applied: $${discount.toFixed(2)}.`
          : 'Order placed successfully!'
      )
      pushNotification(`Order #${order.id} placed successfully.`, 'orders')
      setCartOpen(false)
      setTimeout(() => setCheckoutMessage(null), 2500)
    } catch (err) {
      setCheckoutMessage(null)
      setApiError(getApiErrorMessage(err, 'Checkout failed'))
    } finally {
      setCheckoutLoading(false)
    }
  }

  async function handleProfileSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!user) return
    const formData = new FormData(e.currentTarget)
    const name = String(formData.get('name') || '').trim()
    const email = String(formData.get('email') || '').trim()
    if (!name || !email) return
    setProfileSaving(true)
    setProfileMessage(null)
    try {
      await updateProfile({ name, email })
      setProfileMessage('Profile updated.')
      pushNotification('Profile details updated.', 'account')
      setTimeout(() => setProfileMessage(null), 3000)
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Update failed')
      setProfileMessage(msg)
      setApiError(msg)
    } finally {
      setProfileSaving(false)
    }
  }

  async function toggleWishlist(productId: number) {
    if (!token) {
      setApiError('Sign in to use wishlist')
      return
    }
    try {
      const ids = wishlistIds.includes(productId)
        ? await removeWishlistItem(token, productId)
        : await addWishlistItem(token, productId)
      setWishlistIds(ids)
      pushNotification(
        wishlistIds.includes(productId)
          ? 'Removed item from wishlist.'
          : 'Added item to wishlist.',
        'wishlist'
      )
    } catch {
      setApiError('Wishlist update failed')
    }
  }

  async function handleSubmitReview(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!productDetail || !user || !token) {
      setApiError('Sign in to leave a review')
      return
    }
    setReviewSubmitting(true)
    try {
      if (reviewEditingId != null) {
        const updated = await updateProductReview(productDetail.id, reviewEditingId, {
          rating: reviewRating,
          comment: reviewComment.trim() || null,
        }, token!)
        setProductReviews((prev) => prev.map((r) => (r.id === reviewEditingId ? updated : r)))
      } else {
        const created = await createProductReview(productDetail.id, {
          rating: reviewRating,
          comment: reviewComment.trim() || null,
        }, token!)
        setProductReviews((prev) => [created, ...prev])
      }
      setReviewComment('')
      setReviewRating(5)
      setReviewEditingId(null)
      pushNotification(`Thanks for rating ${productDetail.name}.`, 'reviews')
      const refreshed = await fetchProduct(productDetail.id)
      setProductDetail(refreshed)
      await loadProductReviewsPage(productDetail.id, false)
    } catch {
      setApiError('Could not submit your review')
    } finally {
      setReviewSubmitting(false)
    }
  }

  async function handleDeleteReview(reviewId: number) {
    if (!productDetail || !user || !token) return
    if (!window.confirm('Delete this review?')) return
    try {
      await deleteProductReview(productDetail.id, reviewId, token)
      setProductReviews((prev) => prev.filter((r) => r.id !== reviewId))
      setReviewEditingId(null)
      pushNotification('Review deleted.', 'reviews')
      const refreshed = await fetchProduct(productDetail.id)
      setProductDetail(refreshed)
      await loadProductReviewsPage(productDetail.id, false)
    } catch {
      setApiError('Could not delete review')
    }
  }

  async function handleAdminUserPatch(
    userId: string,
    payload: Partial<Pick<AdminUser, 'role' | 'isActive' | 'name' | 'email'>>,
  ) {
    try {
      const updated = await adminUpdateUser(userId, payload, token ?? null)
      setAdminUsers((prev) => prev.map((u) => (u._id === userId ? updated : u)))
    } catch {
      setApiError('Failed to update user')
    }
  }

  async function handleAdminUserDelete(userId: string) {
    if (!window.confirm('Delete this user account?')) return
    try {
      await adminDeleteUser(userId, token ?? null)
      setAdminUsers((prev) => prev.filter((u) => u._id !== userId))
    } catch {
      setApiError('Failed to delete user')
    }
  }

  async function handleAdminReviewDelete(reviewId: number) {
    if (!window.confirm('Delete this review?')) return
    try {
      await adminDeleteReview(reviewId, token ?? null)
      setAdminReviews((prev) => prev.filter((r) => r.id !== reviewId))
    } catch {
      setApiError('Failed to delete review')
    }
  }

  async function handleAdminReviewSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!adminReviewEdit) return
    try {
      const updated = await adminUpdateReview(
        adminReviewEdit.product_id,
        adminReviewEdit.id,
        {
          author_name: adminReviewEdit.author_name,
          rating: adminReviewEdit.rating,
          comment: adminReviewEdit.comment,
        },
        token ?? null
      )
      setAdminReviews((prev) => prev.map((r) => (r.id === updated.id ? updated : r)))
      setAdminReviewEdit(null)
    } catch {
      setApiError('Failed to update review')
    }
  }

  async function handleAdminPromotionCreate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    try {
      await adminCreatePromotion(
        {
          code: newPromotion.code,
          percentOff: Number(newPromotion.percentOff) / 100,
          minBasketAmount: Number(newPromotion.minBasketAmount || 0),
          maxUses: newPromotion.maxUses ? Number(newPromotion.maxUses) : null,
          expiresAt: newPromotion.expiresAt ? new Date(newPromotion.expiresAt).toISOString() : null,
          categoryScope: newPromotion.categoryScope || null,
          active: true,
        },
        token ?? null
      )
      setNewPromotion({
        code: '',
        percentOff: '10',
        minBasketAmount: '0',
        maxUses: '',
        expiresAt: '',
        categoryScope: '',
      })
      await loadAdminPromotions()
    } catch {
      setApiError('Failed to create promotion')
    }
  }

  async function handleAdminShipment(order: OrderResponse) {
    const draft = shipmentDrafts[order.id] || { trackingId: '', status: 'SHIPPED' as const }
    if (!draft.trackingId.trim()) {
      setApiError('Tracking ID is required')
      return
    }
    try {
      const updated = await adminUpdateShipment(
        order.id,
        { trackingId: draft.trackingId.trim(), status: draft.status },
        token ?? null
      )
      setAllOrders((prev) => prev.map((o) => (o.id === order.id ? updated : o)))
    } catch {
      setApiError('Failed to update shipment')
    }
  }

  async function handleMarkReviewHelpful(reviewId: number) {
    if (!productDetail) return
    if (!token) {
      setApiError('Sign in to mark reviews as helpful')
      return
    }
    setReviewHelpfulBusyId(reviewId)
    try {
      const updated = await markReviewHelpful(productDetail.id, reviewId, token)
      setProductReviews((prev) => prev.map((r) => (r.id === reviewId ? updated : r)))
    } catch (err) {
      const msg = (err as ApiErrorShape | undefined)?.response?.data?.detail
      setApiError(msg === 'You already marked this review as helpful' ? msg : 'Could not mark review as helpful')
      await loadProductReviewsPage(productDetail.id, false)
    } finally {
      setReviewHelpfulBusyId(null)
    }
  }

  useEffect(() => {
    if (!apiError) return
    const t = setTimeout(() => setApiError(null), 5000)
    return () => clearTimeout(t)
  }, [apiError])


  return {
    screen,
    setScreen,
    authMode,
    setAuthMode,
    products,
    setProducts,
    productsLoading,
    setProductsLoading,
    cartOpen,
    setCartOpen,
    checkoutLoading,
    setCheckoutLoading,
    checkoutMessage,
    setCheckoutMessage,
    couponCode,
    setCouponCode,
    shippingAddress,
    setShippingAddress,
    searchQuery,
    setSearchQuery,
    wishlistIds,
    setWishlistIds,
    wishlistProducts,
    setWishlistProducts,
    recommendedProducts,
    setRecommendedProducts,
    relatedProducts,
    setRelatedProducts,
    recentlyViewedIds,
    setRecentlyViewedIds,
    recentlyViewedProducts,
    setRecentlyViewedProducts,
    notifications,
    setNotifications,
    notificationFilter,
    setNotificationFilter,
    categoryFilter,
    setCategoryFilter,
    minPrice,
    setMinPrice,
    maxPrice,
    setMaxPrice,
    inStockOnly,
    setInStockOnly,
    categories,
    setCategories,
    productPage,
    setProductPage,
    productTotal,
    setProductTotal,
    orders,
    setOrders,
    ordersLoading,
    setOrdersLoading,
    orderProductNames,
    setOrderProductNames,
    selectedProductId,
    setSelectedProductId,
    productDetail,
    setProductDetail,
    productDetailLoading,
    setProductDetailLoading,
    productReviews,
    setProductReviews,
    reviewSort,
    setReviewSort,
    reviewHasMore,
    setReviewHasMore,
    reviewLoading,
    setReviewLoading,
    reviewHelpfulBusyId,
    setReviewHelpfulBusyId,
    reviewTotalCount,
    setReviewTotalCount,
    reviewRating,
    setReviewRating,
    reviewComment,
    setReviewComment,
    reviewSubmitting,
    setReviewSubmitting,
    reviewEditingId,
    setReviewEditingId,
    adminProducts,
    setAdminProducts,
    adminProductsLoading,
    setAdminProductsLoading,
    adminFormOpen,
    setAdminFormOpen,
    adminFormSaving,
    setAdminFormSaving,
    adminTab,
    setAdminTab,
    orderAnalytics,
    setOrderAnalytics,
    orderAnalyticsLoading,
    setOrderAnalyticsLoading,
    orderAnalyticsWindow,
    setOrderAnalyticsWindow,
    allOrders,
    setAllOrders,
    allOrdersLoading,
    setAllOrdersLoading,
    adminOrdersPage,
    setAdminOrdersPage,
    adminOrdersTotal,
    setAdminOrdersTotal,
    adminUsers,
    setAdminUsers,
    adminUsersLoading,
    setAdminUsersLoading,
    adminUsersQuery,
    setAdminUsersQuery,
    adminUsersPage,
    setAdminUsersPage,
    adminUsersTotal,
    setAdminUsersTotal,
    adminReviews,
    setAdminReviews,
    adminReviewsLoading,
    setAdminReviewsLoading,
    adminReviewsQuery,
    setAdminReviewsQuery,
    adminReviewsPage,
    setAdminReviewsPage,
    adminReviewsTotal,
    setAdminReviewsTotal,
    adminReviewEdit,
    setAdminReviewEdit,
    adminPromotions,
    setAdminPromotions,
    adminPromotionsLoading,
    setAdminPromotionsLoading,
    adminPromotionsPage,
    setAdminPromotionsPage,
    newPromotion,
    setNewPromotion,
    opsOverview,
    setOpsOverview,
    adminAuditEntries,
    setAdminAuditEntries,
    adminAuditLoading,
    setAdminAuditLoading,
    adminAuditQuery,
    setAdminAuditQuery,
    adminAuditPage,
    setAdminAuditPage,
    adminAuditTotal,
    setAdminAuditTotal,
    adminProductsPage,
    setAdminProductsPage,
    adminProductsTotal,
    setAdminProductsTotal,
    shipmentDrafts,
    setShipmentDrafts,
    adminFormData,
    setAdminFormData,
    profileSaving,
    setProfileSaving,
    profileMessage,
    setProfileMessage,
    apiError,
    setApiError,
    user,
    token,
    loading,
    login,
    register,
    updateProfile,
    logout,
    items,
    total,
    addToCart,
    removeFromCart,
    clearCart,
    currentScreenLabel,
    CATALOG_PAGE_SIZE,
    ADMIN_PAGE_SIZE,
    AUDIT_PAGE_SIZE,
    pagedAdminPromotions,
    unreadNotifications,
    unreadByKind,
    filteredNotifications,
    loadProducts,
    pushNotification,
    openProduct,
    markNotificationRead,
    clearNotifications,
    loadProductReviewsPage,
    loadAdminProducts,
    loadAdminUsers,
    loadAdminReviews,
    loadAdminPromotions,
    loadAdminOrders,
    loadOpsOverview,
    loadOrderAnalytics,
    loadAdminAuditLogs,
    openAdminForm,
    handleAdminSubmit,
    handleAdminDelete,
    handleLogin,
    handleRegister,
    handleCheckout,
    handleProfileSubmit,
    toggleWishlist,
    handleSubmitReview,
    handleDeleteReview,
    handleAdminUserPatch,
    handleAdminUserDelete,
    handleAdminReviewDelete,
    handleAdminReviewSave,
    handleAdminPromotionCreate,
    handleAdminShipment,
    handleMarkReviewHelpful,
  }
}

export type Shop = ReturnType<typeof useShop>
