import { describe, expect, it } from 'vitest'
import { commissionTotals, dealStage, earningKindLabel, earningTiming } from '../src/core/commission'
import type { Earning, MyDeal } from '../src/core/types'

const baseDeal: MyDeal = { quoteProxy: 'Q', quoteNumber: 'Q1-01', leadId: 1, soldSubtotal: 1000, amountPaid: 0 }

function earning(partial: Partial<Earning>): Earning {
  return {
    proxy: 'E', teamMemberProxy: 'T', teamMemberName: 'Rep', kind: 'CommissionDeposit', amount: 10, status: 'Approved',
    earnedDate: '2026-12-01T00:00:00Z', isPayable: false, modifiedDate: '2026-12-01T00:00:00Z', ...partial,
  }
}

describe('dealStage', () => {
  const now = new Date('2026-12-20T12:00:00Z')

  it('waits for the deposit, then the deposit is paid', () => {
    expect(dealStage(baseDeal, now)).toBe('AwaitingDeposit')
    expect(dealStage({ ...baseDeal, depositPaidDate: '2026-12-10T00:00:00Z' }, now)).toBe('DepositPaid')
  })

  it('holds a paid-in-full deal until the right of rescission ends', () => {
    const paid = { ...baseDeal, depositPaidDate: '2026-12-10T00:00:00Z', paidInFullDate: '2026-12-18T00:00:00Z' }
    expect(dealStage({ ...paid, rescissionEnds: '2026-12-22T07:00:00Z' }, now)).toBe('RescissionHold')
    expect(dealStage({ ...paid, rescissionEnds: '2026-12-19T07:00:00Z' }, now)).toBe('PaidInFull')
  })
})

describe('commissionTotals', () => {
  it('is zero when the deal credits someone else', () => {
    expect(commissionTotals(baseDeal)).toEqual({ expected: 0, earned: 0, paid: 0 })
  })

  it('adds the figures and leaves voided earnings out, chargebacks in', () => {
    const deal: MyDeal = {
      ...baseDeal,
      commission: {
        teamMemberProxy: 'T', teamMemberName: 'Rep', splitPercent: 1, depositCommission: 30, finalCommission: 70.1, bonus: 25.2,
        earnings: [
          earning({ amount: 30, status: 'Paid' }),
          earning({ amount: 70.1, status: 'Approved', kind: 'CommissionFinal' }),
          earning({ amount: 99, status: 'Void' }),
          earning({ amount: -30, status: 'Approved', kind: 'Chargeback' }),
        ],
      },
    }
    expect(commissionTotals(deal)).toEqual({ expected: 125.3, earned: 70.1, paid: 30 })
  })
})

describe('earnings', () => {
  const fmt = (value: string) => value.slice(0, 10)

  it('says when each earning is paid', () => {
    expect(earningTiming(earning({ status: 'Paid' }), fmt)).toBe('Paid')
    expect(earningTiming(earning({ status: 'Pending' }), fmt)).toBe('Pending')
    expect(earningTiming(earning({ isPayable: true }), fmt)).toBe('Payable now')
    expect(earningTiming(earning({ payableAfter: '2026-12-22T07:00:00Z' }), fmt)).toBe('Payable 2026-12-22')
    expect(earningTiming(earning({ status: 'Void' }), fmt)).toBe('Voided')
  })

  it('labels kinds and passes unknown ones through', () => {
    expect(earningKindLabel('CommissionFinal')).toBe('Final commission')
    expect(earningKindLabel('Something')).toBe('Something')
  })
})
