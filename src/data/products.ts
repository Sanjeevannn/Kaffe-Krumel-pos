export type Product = {
  id: string
  name: string
  category: string
  subcategory: string
  price: number
  originalPrice?: number
  image: string
  /** Offer-only fields */
  validity?: string
  description?: string
  offerTag?: string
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
] as const

/** Demo products using assets from /public */
export const PRODUCTS: Product[] = [
  ...Array.from({ length: 12 }, (_, i) => ({
    id: `food-${i + 1}`,
    name: 'Cese Cake',
    category: 'Food',
    subcategory: 'hot-drinks',
    price: 3.15,
    originalPrice: 2.15,
    image: '/cheese-cake.png',
  })),
  ...Array.from({ length: 10 }, (_, i) => ({
    id: `drink-${i + 1}`,
    name: 'American Macho',
    category: 'Drinks',
    subcategory: 'hot-drinks',
    price: 3.15,
    originalPrice: 2.15,
    image: '/american-macho.png',
  })),
  ...Array.from({ length: 4 }, (_, i) => ({
    id: `tea-${i + 1}`,
    name: 'American Macho',
    category: 'Drinks',
    subcategory: 'tea',
    price: 3.15,
    originalPrice: 2.15,
    image: '/american-macho.png',
  })),
  ...Array.from({ length: 4 }, (_, i) => ({
    id: `offer-${i + 1}`,
    name: 'Summer Offer',
    category: 'Offer',
    subcategory: 'combo-offer',
    price: 3.15,
    originalPrice: 8.79,
    image: '/offer.png',
    validity: '12/02/2026 - 20/02/2026',
    description: '2 Croissant + 2Tea + 2 Macho',
    offerTag: 'Combo Offer',
  })),
]

export function formatEuro(value: number) {
  return `€${value.toFixed(2).replace('.', ',')}`
}
