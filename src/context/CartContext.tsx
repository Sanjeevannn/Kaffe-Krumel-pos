import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Product } from '../data/products'

export type CartCustomization = { label: string; price: number }

export type CartItem = {
  cartId: string
  productId: string
  name: string
  image: string
  category: string
  price: number
  qty: number
  size?: string
  customizations?: CartCustomization[]
}

type AddCartPayload = {
  product: Product
  qty?: number
  size?: string
  unitPrice?: number
  customizations?: CartCustomization[]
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
}

const CartContext = createContext<CartContextValue | null>(null)

function isProduct(p: AddCartPayload | Product): p is Product {
  return !('product' in p) && 'id' in p && 'name' in p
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
      unitPrice,
      customizations = [],
    } = data

    const price = unitPrice ?? product.price
    const hasCustom = customizations.length > 0 || !!size

    setItems((prev) => {
      // Merge only plain food adds (no size / customizations)
      if (!hasCustom) {
        const existing = prev.find(
          (i) => i.productId === product.id && !i.size && !i.customizations?.length,
        )
        if (existing) {
          return prev.map((i) =>
            i.cartId === existing.cartId
              ? { ...i, qty: i.qty + qty }
              : i,
          )
        }
      }

      return [
        ...prev,
        {
          cartId: `${product.id}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          productId: product.id,
          name: product.name,
          image: product.image,
          category: product.category,
          price,
          qty,
          size,
          customizations: customizations.length ? customizations : undefined,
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

  const { total, discount, loyalty, subtotal } = useMemo(() => {
    const total = items.reduce((sum, i) => {
      const extras =
        i.customizations?.reduce((s, c) => s + c.price, 0) ?? 0
      return sum + (i.price + extras) * i.qty
    }, 0)
    const discount = total > 0 ? 0.15 : 0
    const loyalty = total > 0 ? Math.round(total * 0.04 * 100) / 100 : 0
    const subtotal = Math.max(0, total - discount)
    return { total, discount, loyalty, subtotal }
  }, [items])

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
