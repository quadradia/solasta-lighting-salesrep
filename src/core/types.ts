/**
 * The Solasta API's rep endpoints (`api/me`, MeController in quadradia/solasta-lighting-est-api,
 * Solasta.Business/Models/WRK/MyWorkDtos.cs, EarningDtos.cs, CommissionDtos.cs, PayoutDtos.cs).
 * Dates arrive as ISO strings. Percent fields are fractions (0.1 = 10%).
 */

export interface EarningSummary {
  teamMemberProxy: string
  teamMemberName: string
  /** Waiting for approval or for the job to be completed. */
  pending: number
  payableNow: number
  /** Approved but held until a later date (a payday or the right of rescission). */
  payableLater: number
  paid: number
}

export interface MyAgreement {
  proxy: string
  title: string
  agreementKind: string
  rate?: number | null
  bonusPercent?: number | null
  aboveRetailPercent?: number | null
  paySchedule: string
  effectiveFrom: string
  effectiveTo?: string | null
  isDefault: boolean
  signedDate?: string | null
}

export interface MyProfile {
  teamMemberProxy: string
  firstName: string
  lastName: string
  email?: string | null
  phoneMobile?: string | null
  /** Employee or Contractor. */
  workerType: string
  companyName?: string | null
  isInstaller: boolean
  isSalesRep: boolean
  isCrewLead: boolean
  isHelper: boolean
  agreements: MyAgreement[]
  earnings: EarningSummary
}

export interface MyLead {
  leadId: number
  name: string
  email?: string | null
  phone?: string | null
  city?: string | null
  state?: string | null
  disposition?: string | null
  /** The rep owns the lead. */
  isOwner: boolean
  /** The rep's share of commission when credited (a fraction). */
  splitPercent?: number | null
  /** The signed quote, else the newest that is not superseded. */
  latestQuoteProxy?: string | null
  latestQuoteNumber?: string | null
  latestQuoteStatus?: string | null
  latestQuoteTotal?: number | null
  createdDate: string
}

export type EarningKind = 'InstallPay' | 'CommissionDeposit' | 'CommissionFinal' | 'Bonus' | 'Adjustment' | 'Chargeback'
export type EarningStatus = 'Pending' | 'Approved' | 'Paid' | 'Void'

export interface Earning {
  proxy: string
  teamMemberProxy: string
  teamMemberName: string
  kind: EarningKind | string
  description?: string | null
  basis?: number | null
  basisUnit?: string | null
  rate?: number | null
  /** Positive is owed to the rep; a chargeback is negative. */
  amount: number
  status: EarningStatus | string
  earnedDate: string
  payableAfter?: string | null
  /** Approved and its payableAfter has passed. */
  isPayable: boolean
  approvedDate?: string | null
  installJobProxy?: string | null
  workLogProxy?: string | null
  leadId?: number | null
  leadName?: string | null
  quoteProxy?: string | null
  payoutProxy?: string | null
  reversesEarningProxy?: string | null
  modifiedDate: string
}

export interface RepCommission {
  teamMemberProxy: string
  teamMemberName: string
  splitPercent: number
  agreementProxy?: string | null
  rate?: number | null
  bonusPercent?: number | null
  aboveRetailPercent?: number | null
  depositCommission: number
  finalCommission: number
  bonus: number
  earnings: Earning[]
}

export interface MyDeal {
  quoteProxy: string
  quoteNumber: string
  leadId: number
  leadName?: string | null
  signedDate?: string | null
  soldSubtotal: number
  depositAmount?: number | null
  amountPaid: number
  depositPaidDate?: string | null
  paidInFullDate?: string | null
  rescissionEnds?: string | null
  /** Null when the quote credits someone else now. */
  commission?: RepCommission | null
}

export interface Payout {
  proxy: string
  teamMemberProxy: string
  teamMemberName: string
  workerType: string
  /** Negative when the rep paid back a chargeback. */
  total: number
  /** Payroll, ACH, Check, Zelle, Venmo, Cash or Other. */
  method: string
  reference?: string | null
  /** Draft, Paid or Void. */
  status: string
  periodStart?: string | null
  periodEnd?: string | null
  paidDate?: string | null
  notes?: string | null
  hasReceipt: boolean
  receiptFileName?: string | null
  earningCount: number
  /** Only when one payout is read. */
  earnings?: Earning[] | null
  modifiedDate: string
}
