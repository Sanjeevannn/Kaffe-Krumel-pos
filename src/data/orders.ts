export type OrderType = 'Combo Offer' | 'Normal'

export type OrderRecord = {
  id: string
  itemCount: number
  amount: number
  type: OrderType
  customerName?: string
}
