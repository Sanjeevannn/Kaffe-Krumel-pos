import type { Product } from './products'
import type { OrderRecord } from './orders'

export type ExampleCustomer = {
  id: string
  name: string
  email: string
  phone: string
}

export const EXAMPLE_CATEGORIES = [
  { id: 'cheese-cake', label: 'Cheese cake', icon: '🍰', kind: 'Food' as const },
  { id: 'hot-drinks', label: 'Hot Drinks', icon: '☕', kind: 'Drinks' as const },
  { id: 'cold-drinks', label: 'Cold Drinks', icon: '🥤', kind: 'Drinks' as const },
]

export const EXAMPLE_PRODUCTS: Product[] = [
  {
    id: 'demo-food-1',
    name: 'Cheese Cake',
    category: 'Food',
    subcategory: 'cheese-cake',
    price: 4.5,
    originalPrice: 5.2,
    image: '/cheese-cake.png',
    source: 'demo',
  },
  {
    id: 'demo-drink-1',
    name: 'American Mocha',
    category: 'Drinks',
    subcategory: 'hot-drinks',
    price: 3.15,
    originalPrice: 3.65,
    image: '/american-macho.png',
    source: 'demo',
  },
  {
    id: 'demo-drink-2',
    name: 'Iced Mocha',
    category: 'Drinks',
    subcategory: 'cold-drinks',
    price: 3.5,
    originalPrice: 4.1,
    image: '/american-macho.png',
    source: 'demo',
  },
]

export const EXAMPLE_OFFERS: Product[] = [
  {
    id: 'demo-offer-1',
    name: 'Morning Combo',
    category: 'Offer',
    subcategory: 'combo-offer',
    price: 6.5,
    originalPrice: 8.79,
    image: '/offer.png',
    validity: '01/12/2026 - 31/12/2026',
    description: '1 Croissant + 1 Tea + 1 Mocha',
    offerTag: 'Combo Offer',
    source: 'demo',
  },
  {
    id: 'demo-offer-2',
    name: 'Cake & Coffee',
    category: 'Offer',
    subcategory: 'combo-offer',
    price: 7.2,
    originalPrice: 9.5,
    image: '/offer.png',
    validity: '01/12/2026 - 15/01/2027',
    description: '1 Cheese Cake + 1 Hot Chocolate',
    offerTag: 'Combo Offer',
    source: 'demo',
  },
  {
    id: 'demo-offer-3',
    name: 'Summer Mocha',
    category: 'Offer',
    subcategory: 'single-offer',
    price: 2.8,
    originalPrice: 3.5,
    image: '/offer.png',
    validity: '01/12/2026 - 20/02/2027',
    description: 'Iced Mocha at a set offer price',
    offerTag: 'Single Offer',
    source: 'demo',
  },
]

export const EXAMPLE_ORDERS: OrderRecord[] = [
  { id: 'POS-101', itemCount: 2, amount: 7.65, type: 'Normal', customerName: 'Anna Müller' },
  { id: 'POS-102', itemCount: 3, amount: 6.5, type: 'Combo Offer', customerName: 'Lukas Weber' },
  { id: 'POS-103', itemCount: 1, amount: 4.5, type: 'Normal', customerName: 'Walk-in' },
]

export const EXAMPLE_CUSTOMERS: ExampleCustomer[] = [
  { id: 'cust-1', name: 'Anna Müller', email: 'anna.mueller@email.com', phone: '+49 30 111111' },
  { id: 'cust-2', name: 'Lukas Weber', email: 'lukas.weber@email.com', phone: '+49 30 222222' },
  { id: 'cust-3', name: 'Sofia Klein', email: 'sofia.klein@email.com', phone: '+49 30 333333' },
]

export const EXAMPLE_ORDER_STATS = {
  totalOrders: 3,
  completedOrders: 3,
  productSold: 6,
}
