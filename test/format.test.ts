import { describe, expect, it } from 'vitest'
import { formatDate, formatMoney, formatPercent, formatPlace, phoneHref } from '../src/core/format'

describe('format', () => {
  it('formats money, negatives and whole dollars', () => {
    expect(formatMoney(1234.5)).toBe('$1,234.50')
    expect(formatMoney(-120)).toBe('-$120.00')
    expect(formatMoney(1234.5, { whole: true })).toBe('$1,235')
    expect(formatMoney(null)).toBe('')
  })

  it('formats fractions as percents', () => {
    expect(formatPercent(0.1)).toBe('10%')
    expect(formatPercent(0.125)).toBe('12.5%')
    expect(formatPercent(1)).toBe('100%')
    expect(formatPercent(undefined)).toBe('')
  })

  it('shows a date-only value as that day in any time zone', () => {
    expect(formatDate('2026-12-01')).toBe('Dec 1, 2026')
    expect(formatDate('2026-12-01T00:00:00')).toBe('Dec 1, 2026')
    expect(formatDate(null)).toBe('')
    expect(formatDate('nope')).toBe('')
  })

  it('joins places and builds phone links', () => {
    expect(formatPlace('Provo', 'UT')).toBe('Provo, UT')
    expect(formatPlace(null, 'UT')).toBe('UT')
    expect(phoneHref('+1 (801) 555-0101')).toBe('tel:+18015550101')
    expect(phoneHref('801-555-0101', 'sms')).toBe('sms:8015550101')
    expect(phoneHref('')).toBeUndefined()
  })
})
