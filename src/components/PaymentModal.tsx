import { useEffect, useState } from 'react'
import { formatEuro } from '../data/products'
import { useAuth } from '../context/AuthContext'
import { ApiError } from '../services/http'
import {
  createCardOrder,
  createCashOrder,
  type CartCheckoutBody,
} from '../services/orders'
import './PaymentModal.css'

type PaymentMethod = 'card' | 'cash' | null

type PaymentModalProps = {
  subtotal: number
  customerName: string
  checkoutBody: CartCheckoutBody
  useApi: boolean
  onClose: () => void
  onSuccess: (orderId?: string) => void
}

export function PaymentModal({
  subtotal,
  customerName,
  checkoutBody,
  useApi,
  onClose,
  onSuccess,
}: PaymentModalProps) {
  const { user } = useAuth()
  const [method, setMethod] = useState<PaymentMethod>(null)
  const [paidAmount, setPaidAmount] = useState('')
  const [balanceChecked, setBalanceChecked] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [cardProcessing, setCardProcessing] = useState(false)
  const [cardProgress, setCardProgress] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const paid = parseFloat(paidAmount.replace(',', '.')) || 0
  const balance = Math.max(0, paid - subtotal)

  useEffect(() => {
    if (!cardProcessing) return
    setCardProgress(0)
    const start = Date.now()
    const id = setInterval(() => {
      const p = Math.min(100, ((Date.now() - start) / 2500) * 100)
      setCardProgress(p)
      if (p >= 100) {
        clearInterval(id)
      }
    }, 50)
    return () => clearInterval(id)
  }, [cardProcessing])

  function selectMethod(next: PaymentMethod) {
    setMethod(next)
    setBalanceChecked(false)
    setShowConfirm(false)
    setCardProcessing(false)
    setCardProgress(0)
    setError(null)
    if (next === 'cash') {
      setPaidAmount(subtotal.toFixed(2))
    } else {
      setPaidAmount('')
    }
  }

  async function completeCash() {
    setSubmitting(true)
    setError(null)
    try {
      if (useApi) {
        const order = await createCashOrder(user, {
          ...checkoutBody,
          customerName,
          amountTendered: paid,
        })
        onSuccess(order.id)
        return
      }
      onSuccess()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Cash payment failed.')
    } finally {
      setSubmitting(false)
    }
  }

  async function completeCard() {
    setError(null)
    setCardProcessing(true)
    try {
      let orderId: string | undefined
      if (useApi) {
        const result = await createCardOrder(user, {
          ...checkoutBody,
          customerName,
        })
        orderId = result.orderId
      }
      window.setTimeout(() => onSuccess(orderId), 2600)
    } catch (err) {
      setCardProcessing(false)
      setError(err instanceof ApiError ? err.message : 'Card payment failed.')
    }
  }

  function handleCheckBalance() {
    setBalanceChecked(true)
  }

  function handleConfirmClick() {
    if (method === 'card') {
      void completeCard()
      return
    }
    setShowConfirm(true)
  }

  function handleYes() {
    setShowConfirm(false)
    void completeCash()
  }

  const showCashDetails = method === 'cash'
  const showCardDetails = method === 'card'
  const primaryActionLabel =
    method === 'cash'
      ? balanceChecked
        ? submitting
          ? 'Processing…'
          : 'Confirm payment'
        : 'Check Balance'
      : null

  return (
    <div className="pay-overlay" onClick={onClose}>
      <div
        className="pay-modal"
        role="dialog"
        aria-labelledby="pay-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pay-header">
          <h2 id="pay-title">Payment method</h2>
          <button className="pay-close" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>

        <div className="pay-methods">
          <button
            className={`pay-method ${method === 'card' ? 'active' : ''}`}
            onClick={() => selectMethod('card')}
            type="button"
          >
            <CardIcon />
            <span>Card payment</span>
          </button>
          <button
            className={`pay-method ${method === 'cash' ? 'active' : ''}`}
            onClick={() => selectMethod('cash')}
            type="button"
          >
            <CashIcon />
            <span>Cash payment</span>
          </button>
        </div>

        {!method && (
          <div className="pay-total-pill">
            <span>Subtotal:</span>
            <strong>{formatEuro(subtotal)}</strong>
          </div>
        )}

        {error ? <p className="pay-error">{error}</p> : null}

        {showCashDetails && (
          <div className="pay-details">
            <div className="pay-row primary">
              <span>Subtotal:</span>
              <strong>{formatEuro(subtotal)}</strong>
            </div>

            <label className="pay-amount-field">
              <span>Paid Amount</span>
              <input
                type="text"
                inputMode="decimal"
                placeholder="eg; €3.15"
                value={paidAmount}
                onChange={(e) => {
                  setPaidAmount(e.target.value)
                  setBalanceChecked(false)
                }}
              />
            </label>

            <hr className="pay-divider" />

            <div className="pay-row muted">
              <span>Balance:</span>
              <strong>
                {balanceChecked ? formatEuro(balance) : formatEuro(0)}
              </strong>
            </div>

            {primaryActionLabel && (
              <button
                className="pay-action"
                type="button"
                onClick={
                  balanceChecked ? handleConfirmClick : handleCheckBalance
                }
                disabled={
                  submitting ||
                  !paidAmount ||
                  (balanceChecked && paid < subtotal)
                }
              >
                {primaryActionLabel}
              </button>
            )}
          </div>
        )}

        {showCardDetails && (
          <div className="pay-details card-flow">
            <div className="pay-row primary">
              <span>Subtotal:</span>
              <strong>{formatEuro(subtotal)}</strong>
            </div>

            {cardProcessing ? (
              <div className="card-processing">
                <p className="card-hint">
                  Please insert, tap, or swipe your card...
                </p>
                <p className="card-status">Processing card.....</p>
                <div className="card-progress">
                  <div
                    className="card-progress-bar"
                    style={{ width: `${cardProgress}%` }}
                  />
                </div>
              </div>
            ) : (
              <>
                <p className="card-hint">
                  Please insert, tap, or swipe your card on the terminal.
                </p>
                <button
                  className="pay-action"
                  type="button"
                  onClick={handleConfirmClick}
                >
                  Confirm payment
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {showConfirm && (
        <div className="confirm-overlay" onClick={() => setShowConfirm(false)}>
          <div
            className="confirm-dialog"
            role="alertdialog"
            aria-labelledby="confirm-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="confirm-title">Confirm Payment?</h3>
            <p>Please confirm that you want to process this payment.</p>
            <div className="confirm-actions">
              <button
                type="button"
                className="confirm-no"
                onClick={() => setShowConfirm(false)}
              >
                No
              </button>
              <button type="button" className="confirm-yes" onClick={handleYes}>
                Yes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  )
}

function CardIcon() {
  return (
    <svg width="40" height="32" viewBox="0 0 40 32" fill="none">
      <rect x="1" y="4" width="38" height="24" rx="4" stroke="#00562C" strokeWidth="2.2" />
      <rect x="1" y="10" width="38" height="5" fill="#00562C" />
      <rect x="6" y="20" width="10" height="3" rx="1" fill="#00562C" />
    </svg>
  )
}

function CashIcon() {
  return (
    <svg width="40" height="32" viewBox="0 0 40 32" fill="none">
      <rect x="2" y="6" width="36" height="20" rx="3" stroke="#00562C" strokeWidth="2.2" />
      <circle cx="20" cy="16" r="5" stroke="#00562C" strokeWidth="2" />
      <circle cx="8" cy="16" r="2" fill="#00562C" />
      <circle cx="32" cy="16" r="2" fill="#00562C" />
    </svg>
  )
}
