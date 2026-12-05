/** Parse backend euro strings like "€3,15" or "€3.15". */
export function parseEuro(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (value == null || value === '') return 0
  const num = parseFloat(
    String(value)
      .replace(/[^0-9.,-]/g, '')
      .replace(',', '.'),
  )
  return Number.isFinite(num) ? num : 0
}
