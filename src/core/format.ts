const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const wholeMoney = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

/** $1,234.50; a negative amount is -$12.00. Empty for null. */
export function formatMoney(value: number | null | undefined, options?: { whole?: boolean }): string {
  if (value === null || value === undefined || Number.isNaN(value)) return ''
  return (options?.whole ? wholeMoney : money).format(value)
}

/** A fraction as a percent: 0.1 -> "10%", 0.125 -> "12.5%". */
export function formatPercent(fraction: number | null | undefined): string {
  if (fraction === null || fraction === undefined || Number.isNaN(fraction)) return ''
  const percent = Math.round(fraction * 1000) / 10
  return `${percent}%`
}

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/**
 * "Dec 19, 2026" in the phone's time zone. A date-only value ("2026-12-19", the API's DateTime days) is shown as that
 * day, never shifted by the time zone.
 */
export function formatDate(value: string | null | undefined): string {
  if (!value) return ''
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})(T00:00:00(\.0+)?)?$/.exec(value)
  if (dateOnly) return `${months[Number(dateOnly[2]) - 1]} ${Number(dateOnly[3])}, ${dateOnly[1]}`
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`
}

/** City, ST from whichever parts there are. */
export function formatPlace(city?: string | null, state?: string | null): string {
  return [city, state].filter((part) => part && part.trim()).join(', ')
}

/** Digits for a tel: or sms: link, keeping a leading +. */
export function phoneHref(phone: string | null | undefined, scheme: 'tel' | 'sms' = 'tel'): string | undefined {
  if (!phone) return undefined
  const digits = phone.replace(/[^\d+]/g, '')
  return digits ? `${scheme}:${digits}` : undefined
}
