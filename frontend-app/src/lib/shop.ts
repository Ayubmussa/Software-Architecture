import type { OrderResponse } from '../api/orders'

export type Screen = 'landing' | 'auth' | 'catalog' | 'wishlist' | 'notifications' | 'orders' | 'admin' | 'profile'
export type NotificationKind = 'orders' | 'wishlist' | 'reviews' | 'account'

export type ApiErrorShape = {
  response?: { data?: { message?: string; detail?: string } }
}

export function getApiErrorMessage(err: unknown, fallback: string): string {
  const data = (err as ApiErrorShape | undefined)?.response?.data
  return data?.message ?? data?.detail ?? fallback
}

export type OpsOverview = {
  gateway?: string
  services?: { user?: string; product?: string; order?: string }
} | null

export type ShipmentStep = {
  key: 'placed' | 'paid' | 'shipped' | 'delivered'
  label: string
  done: boolean
  active: boolean
  at?: string | null
}

export function buildShipmentSteps(order: OrderResponse): ShipmentStep[] {
  const status = (order.status || '').toUpperCase()
  const cancelled = status === 'CANCELLED'
  const placedAt = order.createdAt
  const paidAt = order.paidAt ?? null
  const shippedAt = order.shippedAt ?? null
  const deliveredAt = order.deliveredAt ?? null

  const placed = true
  const paid = !!paidAt || ['PAID', 'SHIPPED', 'COMPLETED'].includes(status)
  const shipped = !!shippedAt || ['SHIPPED', 'COMPLETED'].includes(status)
  const delivered = !!deliveredAt || status === 'COMPLETED'

  const steps: ShipmentStep[] = [
    { key: 'placed', label: 'Order placed', done: placed, active: placed && !paid && !cancelled, at: placedAt },
    { key: 'paid', label: 'Payment confirmed', done: paid, active: paid && !shipped && !cancelled, at: paidAt },
    { key: 'shipped', label: 'Shipped', done: shipped, active: shipped && !delivered && !cancelled, at: shippedAt },
    { key: 'delivered', label: 'Delivered', done: delivered, active: delivered && !cancelled, at: deliveredAt },
  ]
  return steps
}
