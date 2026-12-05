export type ProductSource = 'api' | 'demo'

export type ProductSize = {
  id: string
  sizeName: string
  price: number
}

export type Product = {
  id: string
  numericId?: number
  name: string
  category: string
  subcategory: string
  price: number
  originalPrice?: number
  image: string
  validity?: string
  description?: string
  offerTag?: string
  comboOfferId?: number
  sizes?: ProductSize[]
  source?: ProductSource
}

export const MAIN_CATEGORIES = ['Food', 'Drinks', 'Offer'] as const

export const SUB_CATEGORIES = [
  { id: 'hot-drinks', label: 'Hot Drinks', icon: '☕' },
  { id: 'tea', label: 'Tea', icon: '🍵' },
  { id: 'juice', label: 'Juice', icon: '🧃' },
  { id: 'cold-drinks', label: 'Cold Drinks', icon: '🥤' },
  { id: 'mojito', label: 'Mojito', icon: '🍹' },
  { id: 'milkshake', label: 'Milkshake', icon: '🥛' },
] as const

export const OFFER_FILTERS = [
  { id: 'combo-offer', label: 'Combo Offer' },
  { id: 'single-offer', label: 'Single Offer' },
] as const

export const CATEGORY_ICONS: Record<string, string> = {
  'hot-drinks': '☕',
  tea: '🍵',
  juice: '🧃',
  'cold-drinks': '🥤',
  mojito: '🍹',
  milkshake: '🥛',
  'cheese-cake': '🍰',
}

export function formatEuro(value: number) {
  return `€${value.toFixed(2).replace('.', ',')}`
}
