import { env } from '../config/env'
import { parseEuro } from '../lib/money'
import { slugify } from '../lib/slug'
import type { Product, ProductSize } from '../data/products'
import type { ApiCategory, ApiOffer, ApiProduct, StaffUser } from '../types/api'
import { apiRequest } from './http'

export type PosCategory = {
  id: string
  label: string
  icon: string
  kind: 'Food' | 'Drinks'
}

function branchParams(user: StaffUser | null) {
  const branchId = user?.branchId ?? env.branchId
  if (user?.role === 'superadmin' && branchId) return { branchId }
  return {}
}

function fallbackImage(category: string) {
  if (category === 'Offer') return '/offer.png'
  if (category === 'Drinks') return '/american-macho.png'
  return '/cheese-cake.png'
}

function mapSizes(product: ApiProduct): ProductSize[] | undefined {
  if (!product.sizes?.length) return undefined
  return product.sizes
    .filter((size) => size.status !== 'Inactive')
    .map((size) => ({
      id: size.id,
      sizeName: size.sizeName,
      price: parseEuro(size.price),
    }))
}

function productPrice(product: ApiProduct): number {
  const direct = parseEuro(product.price)
  if (direct > 0) return direct
  const size = product.sizes?.find((item) => item.status !== 'Inactive') ?? product.sizes?.[0]
  return parseEuro(size?.price)
}

export function mapProduct(product: ApiProduct): Product {
  const category = product.type === 'drinks' ? 'Drinks' : 'Food'
  return {
    id: String(product.id),
    numericId: product.id,
    name: product.name,
    category,
    subcategory: slugify(product.subCategory || category),
    price: productPrice(product),
    originalPrice: product.originalPrice ? parseEuro(product.originalPrice) : undefined,
    image: product.image || fallbackImage(category),
    description: product.description,
    sizes: mapSizes(product),
    source: 'api',
  }
}

export function mapOffer(offer: ApiOffer): Product {
  const isCombo = offer.type === 'combo'
  return {
    id: `offer-${offer.id}`,
    numericId: offer.id,
    comboOfferId: isCombo ? offer.id : undefined,
    name: offer.name,
    category: 'Offer',
    subcategory: isCombo ? 'combo-offer' : 'single-offer',
    price: parseEuro(offer.offerPrice),
    originalPrice: offer.originalPrice ? parseEuro(offer.originalPrice) : undefined,
    image: offer.image || '/offer.png',
    validity: [offer.validityFrom, offer.validityTo].filter(Boolean).join(' - '),
    description: offer.itemsSummary || offer.description,
    offerTag: isCombo ? 'Combo Offer' : 'Single Offer',
    source: 'api',
  }
}

export function mapCategory(category: ApiCategory): PosCategory {
  const slug = slugify(category.name)
  return {
    id: slug,
    label: category.name,
    icon: category.category === 'Drinks' ? '☕' : '🍰',
    kind: category.category,
  }
}

export async function fetchPosCategories(user: StaffUser | null) {
  const data = await apiRequest<ApiCategory[]>('/pos/menu/categories', {
    params: branchParams(user),
  })
  return (data ?? []).map(mapCategory)
}

export async function fetchPosProducts(user: StaffUser | null) {
  const data = await apiRequest<ApiProduct[] | { items: ApiProduct[] }>('/pos/menu/products', {
    params: branchParams(user),
  })
  const list = Array.isArray(data) ? data : (data?.items ?? [])
  return list.map(mapProduct)
}

export async function fetchPosOffers(user: StaffUser | null) {
  const data = await apiRequest<ApiOffer[]>('/pos/menu/offers', {
    params: branchParams(user),
  })
  return (data ?? []).map(mapOffer)
}
