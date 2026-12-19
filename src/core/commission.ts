import type { Earning, MyDeal } from './types'

export const earningKindLabels: Record<string, string> = {
  CommissionDeposit: 'Deposit commission',
  CommissionFinal: 'Final commission',
  Bonus: 'Bonus',
  Chargeback: 'Chargeback',
  Adjustment: 'Adjustment',
  InstallPay: 'Install pay',
}

export function earningKindLabel(kind: string): string {
  return earningKindLabels[kind] ?? kind
}

/** Where a signed deal is on the way to the rep's commission. */
export type DealStage = 'AwaitingDeposit' | 'DepositPaid' | 'RescissionHold' | 'PaidInFull'

export function dealStage(deal: MyDeal, now: Date = new Date()): DealStage {
  if (deal.paidInFullDate) {
    const ends = deal.rescissionEnds ? new Date(deal.rescissionEnds) : undefined
    return ends && ends.getTime() > now.getTime() ? 'RescissionHold' : 'PaidInFull'
  }
  return deal.depositPaidDate ? 'DepositPaid' : 'AwaitingDeposit'
}

export const dealStageLabels: Record<DealStage, string> = {
  AwaitingDeposit: 'Waiting for deposit',
  DepositPaid: 'Deposit paid',
  RescissionHold: 'Paid in full, 3-day hold',
  PaidInFull: 'Paid in full',
}

export interface CommissionTotals {
  /** Deposit commission + final commission + bonus, as the deal stands now. */
  expected: number
  /** Earnings not voided (chargebacks included). */
  earned: number
  /** Earnings already paid out. */
  paid: number
}

function round2(value: number): number {
  return Math.round(value * 100) / 100
}

export function commissionTotals(deal: MyDeal): CommissionTotals {
  const commission = deal.commission
  if (!commission) return { expected: 0, earned: 0, paid: 0 }
  const live = commission.earnings.filter((earning) => earning.status !== 'Void')
  return {
    expected: round2(commission.depositCommission + commission.finalCommission + commission.bonus),
    earned: round2(live.reduce((sum, earning) => sum + earning.amount, 0)),
    paid: round2(live.filter((earning) => earning.status === 'Paid').reduce((sum, earning) => sum + earning.amount, 0)),
  }
}

/** A short line on when an earning is paid: "Paid", "Payable now", "Payable Dec 23" etc. */
export function earningTiming(earning: Earning, formatDate: (value: string) => string): string {
  switch (earning.status) {
    case 'Paid':
      return 'Paid'
    case 'Void':
      return 'Voided'
    case 'Pending':
      return 'Pending'
    default:
      if (earning.isPayable) return 'Payable now'
      return earning.payableAfter ? `Payable ${formatDate(earning.payableAfter)}` : 'Approved'
  }
}
