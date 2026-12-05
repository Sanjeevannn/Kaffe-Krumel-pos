import { env } from '../config/env'
import type {
  CardCheckoutResult,
  CheckoutItem,
  PosOrderRecord,
  QuoteResult,
  StaffUser,
} from '../types/api'
import { apiRequest } from './http'

function branchFields(user: StaffUser | null) {
  const branchId = user?.branchId ?? env.branchId
  return branchId ? { branchId } : {}
}

function idempotencyKey(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export type CartCheckoutBody = {
  items?: CheckoutItem[]
  comboOfferId?: number
  comboQuantity?: number
  customerName?: string
}

export async function quotePosCart(user: StaffUser | null, cart: CartCheckoutBody) {
  return apiRequest<QuoteResult>('/pos/checkout/quote', {
    method: 'POST',
    body: { ...branchFields(user), ...cart },
  })
}

export async function createCashOrder(
  user: StaffUser | null,
  cart: CartCheckoutBody & { amountTendered: number },
) {
  return apiRequest<PosOrderRecord>('/pos/orders/cash', {
    method: 'POST',
    body: {
      ...branchFields(user),
      ...cart,
      amountTendered: cart.amountTendered,
      idempotencyKey: idempotencyKey('pos-cash'),
    },
  })
}

export async function createCardOrder(user: StaffUser | null, cart: CartCheckoutBody) {
  return apiRequest<CardCheckoutResult>('/pos/orders/card', {
    method: 'POST',
    body: {
      ...branchFields(user),
      ...cart,
      idempotencyKey: idempotencyKey('pos-card'),
    },
  })
}

export async function fetchPosOrders(user: StaffUser | null, search?: string) {
  return apiRequest<PosOrderRecord[]>('/pos/orders', {
    params: {
      ...branchFields(user),
      search: search || undefined,
    },
  })
}

export async function fetchPosOrder(user: StaffUser | null, id: string) {
  return apiRequest<PosOrderRecord>(`/pos/orders/${id}`, {
    params: branchFields(user),
  })
}
