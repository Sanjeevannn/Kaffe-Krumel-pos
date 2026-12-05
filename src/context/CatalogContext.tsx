import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  EXAMPLE_CATEGORIES,
  EXAMPLE_OFFERS,
  EXAMPLE_PRODUCTS,
} from '../data/examples'
import type { Product } from '../data/products'
import {
  fetchPosCategories,
  fetchPosOffers,
  fetchPosProducts,
  type PosCategory,
} from '../services/menu'
import { useAuth } from './AuthContext'

type CatalogContextValue = {
  loading: boolean
  fromApi: boolean
  error: string | null
  categories: PosCategory[]
  products: Product[]
  offers: Product[]
  refresh: () => Promise<void>
}

const CatalogContext = createContext<CatalogContextValue | null>(null)

export function CatalogProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [fromApi, setFromApi] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [categories, setCategories] = useState<PosCategory[]>(EXAMPLE_CATEGORIES)
  const [products, setProducts] = useState<Product[]>(EXAMPLE_PRODUCTS)
  const [offers, setOffers] = useState<Product[]>(EXAMPLE_OFFERS)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [nextCategories, nextProducts, nextOffers] = await Promise.all([
        fetchPosCategories(user).catch(() => [] as PosCategory[]),
        fetchPosProducts(user),
        fetchPosOffers(user).catch(() => [] as Product[]),
      ])

      const hasLiveData =
        nextCategories.length > 0 || nextProducts.length > 0 || nextOffers.length > 0

      if (!hasLiveData) {
        setFromApi(false)
        setCategories(EXAMPLE_CATEGORIES)
        setProducts(EXAMPLE_PRODUCTS)
        setOffers(EXAMPLE_OFFERS)
        return
      }

      setFromApi(true)
      setCategories(nextCategories.length ? nextCategories : EXAMPLE_CATEGORIES)
      setProducts(nextProducts.length ? nextProducts : EXAMPLE_PRODUCTS)
      setOffers(nextOffers.length ? nextOffers : EXAMPLE_OFFERS)
    } catch (err) {
      setFromApi(false)
      setCategories(EXAMPLE_CATEGORIES)
      setProducts(EXAMPLE_PRODUCTS)
      setOffers(EXAMPLE_OFFERS)
      setError(err instanceof Error ? err.message : 'Could not load POS menu')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const value = useMemo(
    () => ({ loading, fromApi, error, categories, products, offers, refresh }),
    [loading, fromApi, error, categories, products, offers, refresh],
  )

  return (
    <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
  )
}

export function useCatalog() {
  const ctx = useContext(CatalogContext)
  if (!ctx) throw new Error('useCatalog must be used within CatalogProvider')
  return ctx
}
