import { useEffect, useMemo, useState } from 'react'
import {
  CATEGORY_ICONS,
  MAIN_CATEGORIES,
  OFFER_FILTERS,
  formatEuro,
  type Product,
} from '../data/products'
import { useCart } from '../context/CartContext'
import { useCatalog } from '../context/CatalogContext'
import { DrinkCustomizeModal } from './DrinkCustomizeModal'
import './ProductGrid.css'

const PAGE_SIZE = 10

export function ProductGrid() {
  const { addItem } = useCart()
  const { products, offers, categories, loading, error, fromApi } = useCatalog()
  const [mainCategory, setMainCategory] = useState<string>('Food')
  const [subCategory, setSubCategory] = useState('')
  const [offerFilter, setOfferFilter] = useState('combo-offer')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [customizeProduct, setCustomizeProduct] = useState<Product | null>(null)

  const isOffer = mainCategory === 'Offer'
  const catalog = isOffer ? offers : products

  const visibleSubs = useMemo(() => {
    const kind = mainCategory === 'Drinks' ? 'Drinks' : 'Food'
    const fromApiCats = categories.filter((c) => c.kind === kind)
    if (fromApiCats.length) {
      return fromApiCats.map((c) => ({
        id: c.id,
        label: c.label,
        icon: CATEGORY_ICONS[c.id] || c.icon,
      }))
    }
    const unique = new Map<string, { id: string; label: string; icon: string }>()
    for (const product of products.filter((p) => p.category === kind)) {
      if (!unique.has(product.subcategory)) {
        unique.set(product.subcategory, {
          id: product.subcategory,
          label: product.subcategory.replace(/-/g, ' '),
          icon: CATEGORY_ICONS[product.subcategory] || (kind === 'Drinks' ? '☕' : '🍰'),
        })
      }
    }
    return [...unique.values()]
  }, [categories, products, mainCategory])

  useEffect(() => {
    if (!isOffer && visibleSubs.length && !visibleSubs.some((s) => s.id === subCategory)) {
      setSubCategory(visibleSubs[0].id)
      setPage(1)
    }
  }, [isOffer, visibleSubs, subCategory])

  const filtered = useMemo(() => {
    return catalog.filter((p) => {
      const matchMain = p.category === mainCategory
      const matchSub = isOffer
        ? p.subcategory === offerFilter
        : mainCategory !== 'Drinks' || p.subcategory === subCategory
      const matchSearch =
        !search ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        (p.description?.toLowerCase().includes(search.toLowerCase()) ?? false)
      return matchMain && matchSub && matchSearch
    })
  }, [catalog, mainCategory, subCategory, offerFilter, search, isOffer])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const start = (currentPage - 1) * PAGE_SIZE
  const pageItems = filtered.slice(start, start + PAGE_SIZE)

  function handleAddClick(product: Product) {
    if (product.category === 'Drinks') {
      setCustomizeProduct(product)
      return
    }
    addItem(product)
  }

  return (
    <section className="product-area">
      <div className="product-filters">
        <div className="main-cats">
          {MAIN_CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`main-cat ${mainCategory === cat ? 'active' : ''}`}
              onClick={() => {
                setMainCategory(cat)
                setPage(1)
              }}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="search-box">
          <SearchIcon />
          <input
            type="search"
            placeholder="Search..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
          />
        </div>
      </div>

      {error && !fromApi ? (
        <p className="catalog-note">Showing example menu. {error}</p>
      ) : null}
      {loading ? <p className="catalog-note">Loading menu…</p> : null}

      {isOffer ? (
        <div className="offer-filters">
          {OFFER_FILTERS.map((f) => (
            <button
              key={f.id}
              className={`offer-chip ${offerFilter === f.id ? 'active' : ''}`}
              onClick={() => {
                setOfferFilter(f.id)
                setPage(1)
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
      ) : (
        <div className="sub-cats">
          {visibleSubs.map((sub) => (
            <button
              key={sub.id}
              className={`sub-cat ${subCategory === sub.id ? 'active' : ''}`}
              onClick={() => {
                setSubCategory(sub.id)
                setPage(1)
              }}
            >
              <span className="sub-cat-icon">{sub.icon}</span>
              <span>{sub.label}</span>
            </button>
          ))}
        </div>
      )}

      <div className={`product-grid ${isOffer ? 'offer-grid' : ''}`}>
        {pageItems.length === 0 && !loading ? (
          <p className="catalog-empty">No items in this section yet.</p>
        ) : null}
        {pageItems.map((product) =>
          isOffer ? (
            <OfferCard
              key={product.id}
              product={product}
              onAdd={() => handleAddClick(product)}
            />
          ) : (
            <ProductCard
              key={product.id}
              product={product}
              onAdd={() => handleAddClick(product)}
            />
          ),
        )}
      </div>

      <div className="product-pagination">
        <span className="showing">
          Showing {String(filtered.length ? start + 1 : 0).padStart(2, '0')}-
          {String(Math.min(start + PAGE_SIZE, filtered.length)).padStart(2, '0')} of{' '}
          {String(filtered.length).padStart(2, '0')} Product
        </span>
        <div className="page-controls">
          <button
            className="page-arrow"
            disabled={currentPage <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            ‹
          </button>
          {Array.from({ length: Math.min(3, totalPages) }, (_, i) => i + 1).map(
            (n) => (
              <button
                key={n}
                className={`page-num ${currentPage === n ? 'active' : ''}`}
                onClick={() => setPage(n)}
              >
                {n}
              </button>
            ),
          )}
          <button
            className="page-arrow"
            disabled={currentPage >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            ›
          </button>
        </div>
      </div>

      {customizeProduct && (
        <DrinkCustomizeModal
          product={customizeProduct}
          onClose={() => setCustomizeProduct(null)}
          onAddToCart={({ product, size, sizeId, qty, unitPrice, customizations }) => {
            addItem({ product, size, sizeId, qty, unitPrice, customizations })
            setCustomizeProduct(null)
          }}
        />
      )}
    </section>
  )
}

function OfferCard({
  product,
  onAdd,
}: {
  product: Product
  onAdd: () => void
}) {
  return (
    <article className="offer-card">
      <div className="offer-img-wrap">
        <img
          src={product.image || '/offer.png'}
          alt={product.name}
          onError={(e) => {
            e.currentTarget.src = '/offer.png'
          }}
        />
      </div>
      <div className="offer-info">
        <h3>{product.name}</h3>
        {product.validity && (
          <p className="offer-validity">Validity: {product.validity}</p>
        )}
        {product.description && (
          <p className="offer-desc">{product.description}</p>
        )}
        <div className="product-footer">
          <span className="price">{formatEuro(product.price)}</span>
          <button
            className="add-btn"
            onClick={onAdd}
            aria-label={`Add ${product.name}`}
          >
            +
          </button>
        </div>
      </div>
    </article>
  )
}

function ProductCard({
  product,
  onAdd,
}: {
  product: Product
  onAdd: () => void
}) {
  return (
    <article className="product-card">
      <div className="product-img-wrap">
        <img
          src={product.image}
          alt={product.name}
          onError={(e) => {
            e.currentTarget.src =
              'data:image/svg+xml,' +
              encodeURIComponent(
                `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="120" viewBox="0 0 160 120"><rect fill="#f3f4f6" width="160" height="120"/><text x="80" y="64" text-anchor="middle" fill="#9ca3af" font-family="sans-serif" font-size="12">${product.name}</text></svg>`,
              )
          }}
        />
      </div>
      <div className="product-info">
        <h3>{product.name}</h3>
        <span className="product-cat">
          {product.subcategory.replace(/-/g, ' ')}
        </span>
        <div className="product-footer">
          <div className="product-prices">
            <span className="price">{formatEuro(product.price)}</span>
            {product.originalPrice != null && (
              <span className="price-old">
                {formatEuro(product.originalPrice)}
              </span>
            )}
          </div>
          <button
            className="add-btn"
            onClick={onAdd}
            aria-label={`Add ${product.name}`}
          >
            +
          </button>
        </div>
      </div>
    </article>
  )
}

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  )
}
