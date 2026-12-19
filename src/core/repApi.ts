import type { ApiClient } from './apiClient'
import type { Earning, EarningKind, MyDeal, MyLead, MyProfile, Payout } from './types'

/** Everything the app reads. The screens only see this, so a mock and the real API are interchangeable. */
export interface RepApi {
  getProfile(): Promise<MyProfile>
  getLeads(search?: string): Promise<MyLead[]>
  getDeals(): Promise<MyDeal[]>
  getEarnings(filter?: { kind?: EarningKind; status?: string }): Promise<Earning[]>
  getPayouts(): Promise<Payout[]>
  getPayout(proxy: string): Promise<Payout>
}

export function createHttpRepApi(client: ApiClient): RepApi {
  return {
    getProfile: () => client.get<MyProfile>('api/me'),
    getLeads: async (search) => (await client.get<MyLead[]>('api/me/leads', { search })) ?? [],
    getDeals: async () => (await client.get<MyDeal[]>('api/me/deals')) ?? [],
    getEarnings: async (filter) =>
      (await client.get<Earning[]>('api/me/earnings', { kind: filter?.kind, status: filter?.status })) ?? [],
    getPayouts: async () => (await client.get<Payout[]>('api/me/payouts')) ?? [],
    getPayout: (proxy) => client.get<Payout>(`api/me/payouts/${encodeURIComponent(proxy)}`),
  }
}
