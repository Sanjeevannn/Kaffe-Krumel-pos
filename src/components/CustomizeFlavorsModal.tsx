import { formatEuro } from '../data/products'
import {
  ADD_IN_OPTIONS,
  ESPRESSO_OPTIONS,
  TOPPING_OPTIONS,
  type DrinkCustomizeState,
} from '../data/drinkOptions'
import './CustomizeFlavorsModal.css'

type Props = {
  state: DrinkCustomizeState
  onChange: (partial: Partial<DrinkCustomizeState>) => void
  onBack: () => void
  onDone: () => void
  onClose: () => void
}

export function CustomizeFlavorsModal({
  state,
  onChange,
  onBack,
  onDone,
  onClose,
}: Props) {
  function toggleAddIn(id: string) {
    const selected = state.addInIds.includes(id)
    onChange({
      addInIds: selected
        ? state.addInIds.filter((x) => x !== id)
        : [...state.addInIds, id],
    })
  }

  function toggleTopping(id: string) {
    const selected = state.toppingIds.includes(id)
    onChange({
      toppingIds: selected
        ? state.toppingIds.filter((x) => x !== id)
        : [...state.toppingIds, id],
    })
  }

  return (
    <div className="flavors-overlay" onClick={(e) => e.stopPropagation()}>
      <div className="flavors-modal" role="dialog" aria-labelledby="flavors-title">
        <div className="flavors-header">
          <button type="button" className="flavors-back" onClick={onBack} aria-label="Back">
            <BackIcon />
          </button>
          <h2 id="flavors-title">Customizing Flavors</h2>
          <button type="button" className="flavors-close" onClick={onClose} aria-label="Close">
            <XIcon />
          </button>
        </div>

        <div className="flavors-body">
          <section>
            <h3>Add ins</h3>
            {ADD_IN_OPTIONS.map((opt) => (
              <SelectRow
                key={opt.id}
                label={opt.label}
                price={opt.price}
                selected={state.addInIds.includes(opt.id)}
                onClick={() => toggleAddIn(opt.id)}
              />
            ))}
          </section>

          <section>
            <h3>Toppings</h3>
            {TOPPING_OPTIONS.map((opt) => (
              <SelectRow
                key={opt.id}
                label={opt.label}
                price={opt.price}
                selected={state.toppingIds.includes(opt.id)}
                onClick={() => toggleTopping(opt.id)}
              />
            ))}
          </section>

          <section>
            <h3>Espresso &amp; Shot Options</h3>
            <div className="flavors-espresso-row">
              <div>
                <small>Expresso and shot options</small>
                <strong>
                  {ESPRESSO_OPTIONS.find((o) => o.id === state.espressoId)?.label}
                </strong>
              </div>
              <div className="stepper">
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      espressoShots: Math.max(1, state.espressoShots - 1),
                    })
                  }
                >
                  −
                </button>
                <span>{state.espressoShots}</span>
                <button
                  type="button"
                  onClick={() =>
                    onChange({ espressoShots: state.espressoShots + 1 })
                  }
                >
                  +
                </button>
              </div>
            </div>
            <div className="flavors-espresso-options">
              {ESPRESSO_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`flavors-chip ${state.espressoId === opt.id ? 'active' : ''}`}
                  onClick={() => onChange({ espressoId: opt.id })}
                >
                  {opt.label}
                  {opt.price > 0 ? ` (+${formatEuro(opt.price)})` : ''}
                </button>
              ))}
            </div>
            <SelectRow
              label="Add Long Shot"
              price={0.5}
              selected={state.longShot}
              onClick={() => onChange({ longShot: !state.longShot })}
            />
          </section>

          <section>
            <h3>Flavors</h3>
            <div className="incl-row flavors-pump">
              <span>Vanilla Syrup Pumps</span>
              <div className="stepper">
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      vanillaPumps: Math.max(0, state.vanillaPumps - 1),
                    })
                  }
                >
                  −
                </button>
                <span>{state.vanillaPumps}</span>
                <button
                  type="button"
                  onClick={() =>
                    onChange({ vanillaPumps: state.vanillaPumps + 1 })
                  }
                >
                  +
                </button>
              </div>
            </div>
            <div className="incl-row flavors-pump">
              <span>Milk Chocolate Sauce Pumps</span>
              <div className="stepper">
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      chocolatePumps: Math.max(0, state.chocolatePumps - 1),
                    })
                  }
                >
                  −
                </button>
                <span>{state.chocolatePumps}</span>
                <button
                  type="button"
                  onClick={() =>
                    onChange({ chocolatePumps: state.chocolatePumps + 1 })
                  }
                >
                  +
                </button>
              </div>
            </div>
            <SelectRow label="Add Sauces" selected={false} onClick={() => {}} />
            <SelectRow label="Add Syrups" selected={false} onClick={() => {}} />
          </section>
        </div>

        <div className="flavors-footer">
          <button type="button" className="btn-done-custom" onClick={onDone}>
            Done Customizing
          </button>
        </div>
      </div>
    </div>
  )
}

function SelectRow({
  label,
  price,
  selected,
  onClick,
}: {
  label: string
  price?: number
  selected: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      className={`select-row ${selected ? 'selected' : ''}`}
      onClick={onClick}
    >
      <span>
        {label}
        {price != null && price > 0 ? (
          <em> (+{formatEuro(price)})</em>
        ) : null}
      </span>
      <GridIcon />
    </button>
  )
}

function BackIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <polyline points="15 18 9 12 15 6" />
    </svg>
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
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  )
}
