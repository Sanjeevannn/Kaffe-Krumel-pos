export type DrinkSize = 'Small' | 'Medium' | 'Large'

export const DRINK_SIZES: DrinkSize[] = ['Small', 'Medium', 'Large']

/** Base sale / original prices per size */
export const SIZE_PRICES: Record<
  DrinkSize,
  { sale: number; original: number }
> = {
  Small: { sale: 2.15, original: 3.15 },
  Medium: { sale: 2.65, original: 3.65 },
  Large: { sale: 3.15, original: 4.15 },
}

export type PaidOption = {
  id: string
  label: string
  price: number
}

export const ESPRESSO_OPTIONS: PaidOption[] = [
  { id: 'signature', label: 'Signature expresso', price: 1 },
  { id: 'dark-caramel', label: 'Dark Caramel Sauce', price: 1 },
  { id: 'mocho', label: 'Mocho Sauce', price: 1 },
  { id: 'white-choco', label: 'White Chocolate Sauce', price: 1 },
]

export const ADD_IN_OPTIONS: PaidOption[] = [
  { id: 'extra-ice', label: 'Extra Ice', price: 1 },
  { id: 'no-ice', label: 'No Ice', price: 0 },
]

export const TOPPING_OPTIONS: PaidOption[] = [
  { id: 'drizzle', label: 'Add Drizzle', price: 0.5 },
  { id: 'whipped', label: 'Add Whipped Cream', price: 0.5 },
]

export type DrinkCustomizeState = {
  size: DrinkSize
  vanillaPumps: number
  chocolatePumps: number
  espressoId: string
  espressoShots: number
  addInIds: string[]
  toppingIds: string[]
  longShot: boolean
  qty: number
}

export function defaultDrinkState(): DrinkCustomizeState {
  return {
    size: 'Small',
    vanillaPumps: 1,
    chocolatePumps: 1,
    espressoId: 'signature',
    espressoShots: 1,
    addInIds: [],
    toppingIds: [],
    longShot: false,
    qty: 1,
  }
}

export function calcDrinkUnitPrice(state: DrinkCustomizeState): number {
  let price = SIZE_PRICES[state.size].sale

  const espresso = ESPRESSO_OPTIONS.find((o) => o.id === state.espressoId)
  if (espresso) price += espresso.price * Math.max(1, state.espressoShots)

  for (const id of state.addInIds) {
    const opt = ADD_IN_OPTIONS.find((o) => o.id === id)
    if (opt) price += opt.price
  }

  for (const id of state.toppingIds) {
    const opt = TOPPING_OPTIONS.find((o) => o.id === id)
    if (opt) price += opt.price
  }

  if (state.longShot) price += 0.5

  // Extra pumps beyond 1 are free in demo (included); paid sauces via espresso expand
  return price
}

export function buildCustomizations(state: DrinkCustomizeState) {
  const list: { label: string; price: number }[] = []

  const espresso = ESPRESSO_OPTIONS.find((o) => o.id === state.espressoId)
  if (espresso && espresso.price > 0) {
    list.push({
      label: espresso.label,
      price: espresso.price * Math.max(1, state.espressoShots),
    })
  }

  for (const id of state.addInIds) {
    const opt = ADD_IN_OPTIONS.find((o) => o.id === id)
    if (opt && opt.price > 0) {
      list.push({ label: opt.label, price: opt.price })
    }
  }

  for (const id of state.toppingIds) {
    const opt = TOPPING_OPTIONS.find((o) => o.id === id)
    if (opt && opt.price > 0) {
      list.push({ label: opt.label, price: opt.price })
    }
  }

  if (state.longShot) {
    list.push({ label: 'Add Long Shot', price: 0.5 })
  }

  return list
}
