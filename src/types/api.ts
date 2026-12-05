export type ApiEnvelope<T> = {
  success: boolean
  data?: T
  message?: string
}

export type StaffUser = {
  email: string
  role: 'superadmin' | 'admin'
  name: string
  staffRole?: 'Admin' | 'Cashier'
  branch?: string
  branchId?: number
  redirectTo?: string
}

export type AuthPayload = {
  accessToken: string
  refreshToken: string
  user: StaffUser
}

export type ApiDrinkSize = {
  id: string
  sizeName: string
  price: string
  status?: string
}

export type ApiProduct = {
  id: number
  type: 'food' | 'drinks'
  name: string
  subCategory: string
  price: string
  description?: string
  image?: string
  status?: string
  sizes?: ApiDrinkSize[]
  originalPrice?: string
  discountPercent?: number
}

export type ApiCategory = {
  id: number
  name: string
  category: 'Food' | 'Drinks'
  image?: string
}

export type ApiOffer = {
  id: number
  type: 'single' | 'combo'
  name: string
  category?: string
  image?: string
  validityFrom?: string
  validityTo?: string
  offerPrice?: string
  originalPrice?: string
  description?: string
  itemsSummary?: string
  productId?: number | null
}

export type CheckoutCustomization = {
  customizationId: number
  groupId: string
  optionId: string
}

export type CheckoutItem = {
  productId: number
  quantity: number
  sizeId?: string
  customizations?: CheckoutCustomization[]
  specialInstructions?: string
}

export type QuoteResult = {
  items: unknown[]
  itemCount: number
  orderType: 'Normal' | 'Combo Offer'
  subtotal: number
  taxAmount: number
  taxRatePercent: number
  total: number
}

export type PosOrderRecord = {
  id: string
  customerName?: string
  itemCount: number
  amount: number
  subtotal?: number
  taxAmount?: number
  status?: string
  paymentStatus?: string
  paymentMethod?: 'cash' | 'card'
  orderType?: 'Normal' | 'Combo Offer'
  orderTime?: string
  orderDate?: string
}

export type CardCheckoutResult = {
  orderId: string
  clientSecret: string | null
  amount: number
  status: string
}
