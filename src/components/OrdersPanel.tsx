import { useEffect, useMemo, useState } from 'react'
import { EXAMPLE_ORDERS, EXAMPLE_ORDER_STATS } from '../data/examples'
import type { OrderRecord, OrderType } from '../data/orders'
import { useAuth } from '../context/AuthContext'
import { fetchPosOrders } from '../services/orders'
import './OrdersPanel.css'

const PAGE_SIZE = 10

export function OrdersPanel() {
  const { user } = useAuth()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<'All' | OrderType>('All')
  const [page, setPage] = useState(1)
  const [orders, setOrders] = useState<OrderRecord[]>(EXAMPLE_ORDERS)
  const [fromApi, setFromApi] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      try {
        const rows = await fetchPosOrders(user, search)
        if (cancelled) return
        if (rows.length) {
          setFromApi(true)
          setOrders(
            rows.map((row) => ({
              id: row.id,
              itemCount: row.itemCount,
              amount: row.amount,
              type: row.orderType === 'Combo Offer' ? 'Combo Offer' : 'Normal',
              customerName: row.customerName,
            })),
          )
        } else {
          setFromApi(false)
          setOrders(EXAMPLE_ORDERS)
        }
      } catch {
        if (!cancelled) {
          setFromApi(false)
          setOrders(EXAMPLE_ORDERS)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [user, search])

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const matchStatus = status === 'All' || o.type === status
      const matchSearch =
        !search ||
        o.id.toLowerCase().includes(search.toLowerCase()) ||
        o.type.toLowerCase().includes(search.toLowerCase()) ||
        (o.customerName?.toLowerCase().includes(search.toLowerCase()) ?? false)
      return matchStatus && matchSearch
    })
  }, [orders, search, status])

  const stats = fromApi
    ? {
        totalOrders: orders.length,
        completedOrders: orders.length,
        productSold: orders.reduce((sum, order) => sum + order.itemCount, 0),
      }
    : EXAMPLE_ORDER_STATS

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const start = (currentPage - 1) * PAGE_SIZE
  const pageItems = filtered.slice(start, start + PAGE_SIZE)

  return (
    <section className="orders-panel">
      <div className="orders-stats">
        <article className="stat-card">
          <div className="stat-icon cart">
            <CartStatIcon />
          </div>
          <div>
            <strong>{stats.totalOrders}</strong>
            <span>Total orders</span>
          </div>
        </article>
        <article className="stat-card">
          <div className="stat-icon check">
            <CheckStatIcon />
          </div>
          <div>
            <strong>{stats.completedOrders}</strong>
            <span>Completed Orders</span>
          </div>
        </article>
        <article className="stat-card">
          <div className="stat-icon bags">
            <BagsStatIcon />
          </div>
          <div>
            <strong>
              {stats.productSold.toLocaleString('de-DE')}
            </strong>
            <span>Product Sold</span>
          </div>
        </article>
      </div>

      <div className="orders-table-wrap">
        <div className="orders-toolbar">
          <div className="orders-search">
            <SearchIcon />
            <input
              type="search"
              placeholder="Search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
            />
          </div>
          <label className="orders-status">
            <FilterIcon />
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value as 'All' | OrderType)
                setPage(1)
              }}
            >
              <option value="All">Status</option>
              <option value="Combo Offer">Combo Offer</option>
              <option value="Normal">Normal</option>
            </select>
          </label>
        </div>

        {loading ? <p className="orders-note">Loading orders…</p> : null}
        {!fromApi && !loading ? (
          <p className="orders-note">Showing example orders until live POS sales exist.</p>
        ) : null}

        <div className="orders-table">
          <div className="orders-thead">
            <span>Order ID</span>
            <span>Item</span>
            <span>Amount</span>
            <span>Type</span>
            <span>Action</span>
          </div>
          <div className="orders-tbody">
            {pageItems.map((order) => (
              <div key={order.id} className="orders-row">
                <span>{order.id}</span>
                <span>{order.itemCount}</span>
                <span>€ {order.amount.toFixed(2)}</span>
                <span>
                  <span
                    className={`type-badge ${
                      order.type === 'Combo Offer' ? 'combo' : 'normal'
                    }`}
                  >
                    {order.type}
                  </span>
                </span>
                <span>
                  <button
                    type="button"
                    className="view-btn"
                    aria-label={`View ${order.id}`}
                  >
                    <EyeIcon />
                  </button>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="orders-pagination">
          <span>
            Showing {String(filtered.length ? start + 1 : 0).padStart(2, '0')}-
            {String(Math.min(start + PAGE_SIZE, filtered.length)).padStart(
              2,
              '0',
            )}{' '}
            of {String(filtered.length).padStart(2, '0')} Orders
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
      </div>
    </section>
  )
}

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  )
}

function FilterIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
    </svg>
  )
}

function EyeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function CartStatIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </svg>
  )
}

function CheckStatIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  )
}

function BagsStatIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  )
}
