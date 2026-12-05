import { useMemo, useState } from 'react'
import { formatEuro, type Product } from '../data/products'
import {
  ADD_IN_OPTIONS,
  DRINK_SIZES,
  ESPRESSO_OPTIONS,
  SIZE_PRICES,
  buildCustomizations,
  calcDrinkUnitPrice,
  defaultDrinkState,
  type DrinkCustomizeState,
  type DrinkSize,
} from '../data/drinkOptions'
import { CustomizeFlavorsModal } from './CustomizeFlavorsModal'
import './DrinkCustomizeModal.css'

type DrinkCustomizeModalProps = {
  product: Product
  onClose: () => void
  onAddToCart: (payload: {
    product: Product
    size: DrinkSize
    sizeId?: string
    qty: number
    unitPrice: number
    customizations: { label: string; price: number }[]
  }) => void
}

export function DrinkCustomizeModal({
  product,
  onClose,
  onAddToCart,
}: DrinkCustomizeModalProps) {
  const [state, setState] = useState<DrinkCustomizeState>(defaultDrinkState)
  const [showEspressoMenu, setShowEspressoMenu] = useState(false)
  const [showAddInMenu, setShowAddInMenu] = useState(false)
  const [showFlavors, setShowFlavors] = useState(false)

  const unitPrice = useMemo(() => calcDrinkUnitPrice(state), [state])
  const lineTotal = unitPrice * state.qty
  const sizePrice = SIZE_PRICES[state.size]

  const espressoLabel =
    ESPRESSO_OPTIONS.find((o) => o.id === state.espressoId)?.label ??
    'Signature expresso'
  const addInLabel =
    state.addInIds.length > 0
      ? state.addInIds
          .map((id) => ADD_IN_OPTIONS.find((o) => o.id === id)?.label)
          .filter(Boolean)
          .join(', ')
      : 'None'

  function patch(partial: Partial<DrinkCustomizeState>) {
    setState((s) => ({ ...s, ...partial }))
  }

  function reset() {
    setState(defaultDrinkState())
    setShowEspressoMenu(false)
    setShowAddInMenu(false)
  }

  function handleAdd() {
    const customizations = buildCustomizations(state)
    const matchedSize = product.sizes?.find(
      (item) => item.sizeName.toLowerCase() === state.size.toLowerCase(),
    )
    onAddToCart({
      product,
      size: state.size,
      sizeId: matchedSize?.id,
      qty: state.qty,
      unitPrice: matchedSize?.price || SIZE_PRICES[state.size].sale,
      customizations,
    })
  }

  return (
    <div className="drink-overlay" onClick={onClose}>
      <div
        className="drink-modal"
        role="dialog"
        aria-labelledby="drink-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drink-modal-header">
          <h2 id="drink-title">{product.name}</h2>
          <button className="drink-close" onClick={onClose} aria-label="Close">
            <XIcon />
          </button>
        </div>

        <div className="drink-modal-body">
          <div className="drink-hero">
            <span className="drink-badge">10%</span>
            <img src={product.image} alt={product.name} />
          </div>

          {/* Step 1 — Size */}
          <div className="drink-sizes">
            {DRINK_SIZES.map((size) => (
              <button
                key={size}
                type="button"
                className={`drink-size ${state.size === size ? 'active' : ''}`}
                onClick={() => patch({ size })}
              >
                {size}
              </button>
            ))}
          </div>

          <div className="drink-size-price">
            <span className="sale">{formatEuro(sizePrice.sale)}</span>
            <span className="orig">{formatEuro(sizePrice.original)}</span>
          </div>

          {/* Step 2 — What's Included */}
          <div className="drink-included">
            <h3>What&apos;s Included</h3>

            <div className="incl-row">
              <span>Vanilla Syrup Pumps</span>
              <Stepper
                value={state.vanillaPumps}
                onChange={(v) => patch({ vanillaPumps: v })}
              />
            </div>

            <div className="incl-row">
              <span>Milk Chocolate Sauce Pumps</span>
              <Stepper
                value={state.chocolatePumps}
                onChange={(v) => patch({ chocolatePumps: v })}
              />
            </div>

            {/* Step 3 — Espresso */}
            <div className="incl-select-wrap">
              <button
                type="button"
                className={`incl-select ${showEspressoMenu ? 'open' : ''}`}
                onClick={() => {
                  setShowEspressoMenu((v) => !v)
                  setShowAddInMenu(false)
                }}
              >
                <div>
                  <small>Expresso and shot options</small>
                  <strong>{espressoLabel}</strong>
                </div>
                <GridIcon />
              </button>
              {showEspressoMenu && (
                <div className="incl-dropdown">
                  {ESPRESSO_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={state.espressoId === opt.id ? 'active' : ''}
                      onClick={() => {
                        patch({ espressoId: opt.id })
                        setShowEspressoMenu(false)
                      }}
                    >
                      <span>{opt.label}</span>
                      {opt.price > 0 && (
                        <span className="opt-price">
                          +{formatEuro(opt.price)}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Add-ins */}
            <div className="incl-select-wrap">
              <button
                type="button"
                className={`incl-select ${showAddInMenu ? 'open' : ''}`}
                onClick={() => {
                  setShowAddInMenu((v) => !v)
                  setShowEspressoMenu(false)
                }}
              >
                <div>
                  <small>Add ins</small>
                  <strong>{addInLabel}</strong>
                </div>
                <GridIcon />
              </button>
              {showAddInMenu && (
                <div className="incl-dropdown">
                  {ADD_IN_OPTIONS.map((opt) => {
                    const selected = state.addInIds.includes(opt.id)
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        className={selected ? 'active' : ''}
                        onClick={() => {
                          patch({
                            addInIds: selected
                              ? state.addInIds.filter((id) => id !== opt.id)
                              : [...state.addInIds.filter((id) => id !== opt.id), opt.id],
                          })
                        }}
                      >
                        <span>{opt.label}</span>
                        {opt.price > 0 && (
                          <span className="opt-price">
                            +{formatEuro(opt.price)}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="drink-mid-actions">
            <button type="button" className="btn-reset" onClick={reset}>
              Reset
            </button>
            <button
              type="button"
              className="btn-customize"
              onClick={() => setShowFlavors(true)}
            >
              Customize
            </button>
          </div>
        </div>

        {/* Step 4 — Qty + Add */}
        <div className="drink-footer">
          <div className="drink-footer-row">
            <Stepper
              value={state.qty}
              min={1}
              large
              onChange={(v) => patch({ qty: v })}
            />
            <strong className="drink-line-total">{formatEuro(lineTotal)}</strong>
          </div>
          <button type="button" className="btn-add-cart" onClick={handleAdd}>
            Add to Cart
          </button>
        </div>
      </div>

      {showFlavors && (
        <CustomizeFlavorsModal
          state={state}
          onChange={patch}
          onBack={() => setShowFlavors(false)}
          onDone={() => setShowFlavors(false)}
          onClose={onClose}
        />
      )}
    </div>
  )
}

function Stepper({
  value,
  onChange,
  min = 0,
  large = false,
}: {
  value: number
  onChange: (v: number) => void
  min?: number
  large?: boolean
}) {
  return (
    <div className={`stepper ${large ? 'large' : ''}`}>
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        aria-label="Decrease"
      >
        −
      </button>
      <span>{value}</span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        aria-label="Increase"
      >
        +
      </button>
    </div>
  )
}

function XIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  )
}

function GridIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  )
}
