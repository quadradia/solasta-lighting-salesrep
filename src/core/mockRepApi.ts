import type { RepApi } from './repApi'
import type { Earning, MyDeal, MyLead, MyProfile, Payout } from './types'

/** Sample data for demos and for building screens before the API is reachable. All names are made up. */
const rep = { teamMemberProxy: 'WKTM-DEMO', teamMemberName: 'Jordan Rivera' }

function earning(partial: Partial<Earning> & Pick<Earning, 'proxy' | 'kind' | 'amount' | 'status'>): Earning {
  return {
    ...rep,
    earnedDate: '2026-12-01T17:00:00Z',
    isPayable: false,
    modifiedDate: '2026-12-01T17:00:00Z',
    ...partial,
  }
}

const earnings: Earning[] = [
  earning({ proxy: 'WKER-1', kind: 'CommissionDeposit', amount: 210, status: 'Paid', leadId: 101, leadName: 'Taylor Brooks', quoteProxy: 'MAQT-1', earnedDate: '2026-11-20T18:00:00Z', payoutProxy: 'WKPO-1', description: 'Deposit commission Q101-01' }),
  earning({ proxy: 'WKER-2', kind: 'CommissionFinal', amount: 490, status: 'Approved', isPayable: true, leadId: 101, leadName: 'Taylor Brooks', quoteProxy: 'MAQT-1', earnedDate: '2026-12-10T18:00:00Z', payableAfter: '2026-12-14T07:00:00Z', description: 'Final commission Q101-01' }),
  earning({ proxy: 'WKER-3', kind: 'Bonus', amount: 325, status: 'Approved', leadId: 101, leadName: 'Taylor Brooks', quoteProxy: 'MAQT-1', earnedDate: '2026-12-17T18:00:00Z', payableAfter: '2026-12-22T07:00:00Z', description: 'Bonus Q101-01' }),
  earning({ proxy: 'WKER-4', kind: 'CommissionDeposit', amount: 157.5, status: 'Approved', isPayable: true, leadId: 102, leadName: 'Morgan Ellis', quoteProxy: 'MAQT-2', earnedDate: '2026-12-12T18:00:00Z', payableAfter: '2026-12-12T18:00:00Z', description: 'Deposit commission Q102-02' }),
  earning({ proxy: 'WKER-5', kind: 'Chargeback', amount: -120, status: 'Approved', isPayable: true, leadId: 104, leadName: 'Casey Nguyen', quoteProxy: 'MAQT-4', earnedDate: '2026-12-05T18:00:00Z', description: 'Canceled deal Q104-01', reversesEarningProxy: 'WKER-0' }),
]

const deals: MyDeal[] = [
  {
    quoteProxy: 'MAQT-1', quoteNumber: 'Q101-01', leadId: 101, leadName: 'Taylor Brooks', signedDate: '2026-11-18T20:00:00Z',
    soldSubtotal: 7000, depositAmount: 2100, amountPaid: 7420, depositPaidDate: '2026-11-20T18:00:00Z',
    paidInFullDate: '2026-12-17T18:00:00Z', rescissionEnds: '2026-12-22T07:00:00Z',
    commission: {
      ...rep, splitPercent: 1, rate: 0.1, bonusPercent: 0.5, aboveRetailPercent: 1,
      depositCommission: 210, finalCommission: 490, bonus: 325,
      earnings: earnings.filter((e) => e.quoteProxy === 'MAQT-1'),
    },
  },
  {
    quoteProxy: 'MAQT-2', quoteNumber: 'Q102-02', leadId: 102, leadName: 'Morgan Ellis', signedDate: '2026-12-09T21:00:00Z',
    soldSubtotal: 5250, depositAmount: 3150, amountPaid: 3150, depositPaidDate: '2026-12-12T18:00:00Z',
    commission: {
      ...rep, splitPercent: 0.5, rate: 0.1, bonusPercent: 0.5, aboveRetailPercent: 1,
      depositCommission: 157.5, finalCommission: 105, bonus: 60,
      earnings: earnings.filter((e) => e.quoteProxy === 'MAQT-2'),
    },
  },
  {
    quoteProxy: 'MAQT-3', quoteNumber: 'Q103-01', leadId: 103, leadName: 'Riley Park', signedDate: '2026-12-16T19:00:00Z',
    soldSubtotal: 4100, depositAmount: 1230, amountPaid: 0,
    commission: { ...rep, splitPercent: 1, rate: 0.1, bonusPercent: 0.5, aboveRetailPercent: 1, depositCommission: 123, finalCommission: 287, bonus: 0, earnings: [] },
  },
]

const leads: MyLead[] = [
  { leadId: 101, name: 'Taylor Brooks', email: 'taylor@example.com', phone: '+18015550101', city: 'Provo', state: 'UT', disposition: 'Won', isOwner: true, splitPercent: 1, latestQuoteProxy: 'MAQT-1', latestQuoteNumber: 'Q101-01', latestQuoteStatus: 'Signed', latestQuoteTotal: 7420, createdDate: '2026-11-02T16:00:00Z' },
  { leadId: 102, name: 'Morgan Ellis', email: 'morgan@example.com', phone: '+18015550102', city: 'Orem', state: 'UT', disposition: 'Won', isOwner: false, splitPercent: 0.5, latestQuoteProxy: 'MAQT-2', latestQuoteNumber: 'Q102-02', latestQuoteStatus: 'Signed', latestQuoteTotal: 5565, createdDate: '2026-11-25T16:00:00Z' },
  { leadId: 103, name: 'Riley Park', phone: '+18015550103', city: 'Lehi', state: 'UT', disposition: 'Won', isOwner: true, splitPercent: 1, latestQuoteProxy: 'MAQT-3', latestQuoteNumber: 'Q103-01', latestQuoteStatus: 'Signed', latestQuoteTotal: 4346, createdDate: '2026-12-08T16:00:00Z' },
  { leadId: 105, name: 'Avery Collins', email: 'avery@example.com', phone: '+18015550105', city: 'American Fork', state: 'UT', disposition: 'Quoted', isOwner: true, latestQuoteProxy: 'MAQT-5', latestQuoteNumber: 'Q105-01', latestQuoteStatus: 'Sent', latestQuoteTotal: 3890, createdDate: '2026-12-15T16:00:00Z' },
  { leadId: 106, name: 'Jamie Fox', phone: '+18015550106', city: 'Spanish Fork', state: 'UT', disposition: 'New', isOwner: true, createdDate: '2026-12-18T16:00:00Z' },
]

const payouts: Payout[] = [
  {
    proxy: 'WKPO-1', ...rep, workerType: 'Contractor', total: 210, method: 'Zelle', reference: 'ZL-4471', status: 'Paid',
    paidDate: '2026-11-28', hasReceipt: false, earningCount: 1, modifiedDate: '2026-11-28T18:00:00Z',
  },
]

const profile: MyProfile = {
  teamMemberProxy: rep.teamMemberProxy, firstName: 'Jordan', lastName: 'Rivera', email: 'jordan@example.com',
  phoneMobile: '+18015550100', workerType: 'Contractor', isInstaller: false, isSalesRep: true, isCrewLead: false, isHelper: false,
  agreements: [{
    proxy: 'WKAG-1', title: 'Sales commission agreement', agreementKind: 'SalesCommission', rate: 0.1, bonusPercent: 0.5,
    aboveRetailPercent: 1, paySchedule: 'OnCompletion', effectiveFrom: '2026-11-01', isDefault: true, signedDate: '2026-10-30T18:00:00Z',
  }],
  earnings: { ...rep, pending: 0, payableNow: 527.5, payableLater: 325, paid: 210 },
}

const delay = <T,>(value: T): Promise<T> => new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), 250))

export function createMockRepApi(): RepApi {
  return {
    getProfile: () => delay(profile),
    getLeads: (search) => {
      const term = search?.trim().toLowerCase()
      return delay(term ? leads.filter((l) => [l.name, l.email, l.phone, l.city].some((v) => v?.toLowerCase().includes(term))) : leads)
    },
    getDeals: () => delay(deals),
    getEarnings: (filter) => delay(earnings.filter((e) => (!filter?.kind || e.kind === filter.kind) && (!filter?.status || e.status === filter.status))),
    getPayouts: () => delay(payouts),
    getPayout: async (proxy) => {
      const payout = payouts.find((p) => p.proxy === proxy)
      if (!payout) throw new Error('Not found.')
      return delay({ ...payout, earnings: earnings.filter((e) => e.payoutProxy === proxy) })
    },
  }
}
