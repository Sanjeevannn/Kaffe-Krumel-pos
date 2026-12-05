import { useMemo, useState } from 'react'
import { formatEuro } from '../data/products'
import { EXAMPLE_CUSTOMERS } from '../data/examples'
import { useCart } from '../context/CartContext'
import { PaymentModal } from './PaymentModal'
import './OrderSidebar.css'

export function OrderSidebar() {
  const {
    items,
    clearCart,
    total,
    discount,
    loyalty,
    subtotal,
    removeItem,
    updateQty,
    usesLiveApi,
    toCheckoutBody,
  } = useCart()
  const [showPayment, setShowPayment] = useState(false)
  const [customerQuery, setCustomerQuery] = useState('')
  const [customer, setCustomer] = useState<string | null>(null)
  const [walkIn, setWalkIn] = useState(false)

  const customerMatches = useMemo(() => {
    const q = customerQuery.trim().toLowerCase()
    if (!q) return EXAMPLE_CUSTOMERS
    return EXAMPLE_CUSTOMERS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.includes(q),
    )
  }, [customerQuery])

  function handlePaymentSuccess() {
    setShowPayment(false)
    clearCart()
  }

  function handleCustomerSearch() {
    const name = customerQuery.trim()
    if (!name) return
    const match = customerMatches[0]
    setCustomer(match?.name ?? name)
    setWalkIn(false)
  }

  function selectCustomer(name: string) {
    setCustomer(name)
    setCustomerQuery(name)
    setWalkIn(false)
  }

  function handleWalkIn() {
    setWalkIn(true)
    setCustomer('Walk-in')
    setCustomerQuery('')
  }

  return (
    <>
      <aside className="order-sidebar">
        <div className="order-header">
          <h2>Current Order</h2>
        </div>

        <div className="customer-block">
          <div className="customer-search-row">
            <div className="customer-search">
              <input
                type="text"
                placeholder="Customer Details"
                value={customerQuery}
                onChange={(e) => setCustomerQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCustomerSearch()
                }}
              />
              <button
                type="button"
                className="customer-search-btn"
                onClick={handleCustomerSearch}
                aria-label="Search customer"
              >
                <SearchIcon />
              </button>
            </div>
            <button
              type="button"
              className={`walk-in-btn ${walkIn ? 'active' : ''}`}
              onClick={handleWalkIn}
            >
              <WalkIcon />
              Walk-in
            </button>
          </div>
          {customerQuery && customerMatches.length > 0 && !walkIn ? (
            <ul className="customer-suggest">
              {customerMatches.map((c) => (
                <li key={c.id}>
                  <button type="button" onClick={() => selectCustomer(c.name)}>
                    <strong>{c.name}</strong>
                    <span>{c.email}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          {customer && (
            <div className="customer-banner">Customer: {customer}</div>
          )}
        </div>

        <div className="order-list-head">
          <p>Order list</p>
          <button
            className="clear-cart"
            onClick={clearCart}
            disabled={items.length === 0}
          >
            Clear Cart
          </button>
        </div>

        <div className="order-body">
          {items.length === 0 ? (
            <div className="order-empty">
              <EmptyCartIcon />
              <p>You have no active orders right now.</p>
            </div>
          ) : (
            <ul className="order-list">
              {items.map((item) => {
                const extras =
                  item.customizations?.reduce((s, c) => s + c.price, 0) ?? 0
                const lineTotal = (item.price + extras) * item.qty
                const isCustomized = (item.customizations?.length ?? 0) > 0

                return (
                  <li key={item.cartId} className="order-item">
                    <img
                      className="order-item-img"
                      src={item.image}
                      alt={item.name}
                    />
                    <div className="order-item-main">
                      <div className="order-item-top">
                        <div>
                          <strong>{item.name}</strong>
                          {item.size && (
                            <span className="order-item-size">{item.size}</span>
                          )}
                        </div>
                        <button
                          className="remove-item"
                          onClick={() => removeItem(item.cartId)}
                          aria-label={`Remove ${item.name}`}
                        >
                          <TrashIcon />
                        </button>
                      </div>

                      {isCustomized && (
                        <div className="order-custom">
                          <span className="order-custom-label">Customized</span>
                          {item.customizations!.map((c) => (
                            <span key={c.label} className="order-custom-line">
                              + {c.label} (+{formatEuro(c.price)})
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="order-item-bottom">
                        <span className="order-item-price">
                          {formatEuro(item.price)}
                        </span>
                        <div className="qty-controls">
                          <button
                            type="button"
                            onClick={() =>
                              updateQty(item.cartId, item.qty - 1)
                            }
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <span>{item.qty}</span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQty(item.cartId, item.qty + 1)
                            }
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                        <span className="order-item-total">
                          {formatEuro(lineTotal)}
                        </span>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <div className="order-footer">
          {items.length > 0 && (
            <div className="totals-block">
              <div className="total-row">
                <span>Total:</span>
                <span>{formatEuro(total)}</span>
              </div>
              <div className="total-row loyalty">
                <span>Loyalty points (earned):</span>
                <span>+ {formatEuro(loyalty)}</span>
              </div>
              <div className="total-row discount">
                <span>Discount:</span>
                <span>− {formatEuro(discount)}</span>
              </div>
              <div className="total-row subtotal">
                <span>Subtotal:</span>
                <strong>{formatEuro(subtotal)}</strong>
              </div>
            </div>
          )}
          {items.length === 0 && (
            <div className="subtotal-row empty-sub">
              <span>Subtotal:</span>
              <strong>{formatEuro(0)}</strong>
            </div>
          )}
          <button
            className="proceed-btn"
            disabled={items.length === 0}
            onClick={() => setShowPayment(true)}
          >
            Proceed Order
          </button>
        </div>
      </aside>

      {showPayment && (
        <PaymentModal
          subtotal={subtotal}
          customerName={customer || 'Walk-in'}
          checkoutBody={toCheckoutBody()}
          useApi={usesLiveApi}
          onClose={() => setShowPayment(false)}
          onSuccess={handlePaymentSuccess}
        />
      )}
    </>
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

function WalkIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="5" r="2" />
      <path d="M10 22l2-6 2 2 3 4M10 14l-2 2-3 1M12 8l-1 4 3 2" />
    </svg>
  )
}

function TrashIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <line x1="10" y1="11" x2="10" y2="17" />
      <line x1="14" y1="11" x2="14" y2="17" />
    </svg>
  )
}

function EmptyCartIcon() {
  return (
    <svg
      width="120"
      height="100"
      viewBox="0 0 120 100"
      fill="none"
      stroke="#d1d5db"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse cx="42" cy="48" rx="28" ry="8" />
      <path d="M14 48c0-12 12-22 28-22s28 10 28 22" />
      <path d="M18 55h48" />
      <path d="M20 60h44" />
      <ellipse cx="42" cy="66" rx="24" ry="6" />
      <path d="M78 40h28l-4 40H82l-4-40z" />
      <path d="M106 48h8c4 0 6 3 6 6s-2 6-6 6h-6" />
      <ellipse cx="92" cy="40" rx="14" ry="5" />
      <path d="M86 28c2-4 4-6 4-10M96 28c2-4 3-6 3-10" />
    </svg>
  )
}
