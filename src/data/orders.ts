export type OrderType = 'Combo Offer' | 'Normal'

export type OrderRecord = {
  id: string
  itemCount: number
  amount: number
  type: OrderType
}

export const ORDER_STATS = {
  totalOrders: 45,
  completedOrders: 45,
  productSold: 1234,
}

export const ORDERS: OrderRecord[] = Array.from({ length: 10 }, (_, i) => ({
  id: `Or ${123 + i}`,
  itemCount: 2 + (i % 3),
  amount: 123,
  type: i < 5 ? 'Combo Offer' : 'Normal',
}))
