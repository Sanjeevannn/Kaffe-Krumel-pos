import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Product } from '../data/products'
import type { CheckoutCustomization, CheckoutItem } from '../types/api'

export type CartCustomization = { label: string; price: number }

export type CartItem = {
  cartId: string
  productId: string
  numericProductId?: number
  comboOfferId?: number
  name: string
  image: string
  category: string
  price: number
  qty: number
  size?: string
  sizeId?: string
  customizations?: CartCustomization[]
  customizationSelections?: CheckoutCustomization[]
  source?: Product['source']
}

type AddCartPayload = {
  product: Product
  qty?: number
  size?: string
  sizeId?: string
  unitPrice?: number
  customizations?: CartCustomization[]
  customizationSelections?: CheckoutCustomization[]
}

type CartContextValue = {
  items: CartItem[]
  addItem: (payload: AddCartPayload | Product) => void
  removeItem: (cartId: string) => void
  updateQty: (cartId: string, qty: number) => void
  clearCart: () => void
  total: number
  discount: number
  loyalty: number
  subtotal: number
  usesLiveApi: boolean
  toCheckoutBody: () => {
    items?: CheckoutItem[]
    comboOfferId?: number
    comboQuantity?: number
  }
}

const CartContext = createContext<CartContextValue | null>(null)

function isProduct(p: AddCartPayload | Product): p is Product {
  return !('product' in p) && 'id' in p && 'name' in p
}

function specialInstructions(item: CartItem) {
  return [
    item.size,
    ...(item.customizations?.map((c) => c.label) ?? []),
  ]
    .filter(Boolean)
    .join(', ')
    .slice(0, 500)
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])

  function addItem(payload: AddCartPayload | Product) {
    const data: AddCartPayload = isProduct(payload)
      ? { product: payload, qty: 1 }
      : payload

    const {
      product,
      qty = 1,
      size,
      sizeId,
      unitPrice,
      customizations = [],
      customizationSelections,
    } = data

    const price = unitPrice ?? product.price
    const hasCustom = customizations.length > 0 || !!size

    setItems((prev) => {
      if (product.comboOfferId) {
        return [
          {
            cartId: `${product.id}-${Date.now()}`,
            productId: product.id,
            numericProductId: product.numericId,
            comboOfferId: product.comboOfferId,
            name: product.name,
            image: product.image,
            category: product.category,
            price,
            qty,
            source: product.source,
          },
        ]
      }

      const withoutCombo = prev.filter((item) => !item.comboOfferId)

      if (!hasCustom) {
        const existing = withoutCombo.find(
          (i) => i.productId === product.id && !i.size && !i.customizations?.length,
        )
        if (existing) {
          return withoutCombo.map((i) =>
            i.cartId === existing.cartId ? { ...i, qty: i.qty + qty } : i,
          )
        }
      }

      return [
        ...withoutCombo,
        {
          cartId: `${product.id}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          productId: product.id,
          numericProductId: product.numericId,
          name: product.name,
          image: product.image,
          category: product.category,
          price,
          qty,
          size,
          sizeId,
          customizations: customizations.length ? customizations : undefined,
          customizationSelections,
          source: product.source,
        },
      ]
    })
  }

  function removeItem(cartId: string) {
    setItems((prev) => prev.filter((i) => i.cartId !== cartId))
  }

  function updateQty(cartId: string, qty: number) {
    if (qty < 1) {
      removeItem(cartId)
      return
    }
    setItems((prev) =>
      prev.map((i) => (i.cartId === cartId ? { ...i, qty } : i)),
    )
  }

  function clearCart() {
    setItems([])
  }

  const { total, discount, loyalty, subtotal, usesLiveApi } = useMemo(() => {
    const total = items.reduce((sum, i) => {
      const extras = i.customizations?.reduce((s, c) => s + c.price, 0) ?? 0
      return sum + (i.price + extras) * i.qty
    }, 0)
    const discount = 0
    const loyalty = total > 0 ? Math.round(total * 0.04 * 100) / 100 : 0
    const subtotal = Math.max(0, total - discount)
    const usesLiveApi = items.length > 0 && items.every((item) => item.source === 'api')
    return { total, discount, loyalty, subtotal, usesLiveApi }
  }, [items])

  function toCheckoutBody() {
    const combo = items.find((item) => item.comboOfferId)
    if (combo?.comboOfferId) {
      return { comboOfferId: combo.comboOfferId, comboQuantity: combo.qty }
    }
    return {
      items: items
        .filter((item) => item.numericProductId)
        .map((item) => ({
          productId: item.numericProductId as number,
          quantity: item.qty,
          sizeId: item.sizeId,
          customizations: item.customizationSelections,
          specialInstructions: specialInstructions(item) || undefined,
        })),
    }
  }

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQty,
        clearCart,
        total,
        discount,
        loyalty,
        subtotal,
        usesLiveApi,
        toCheckoutBody,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
