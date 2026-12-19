import { createContext, useContext, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import type { RepApi } from './repApi'

const RepApiContext = createContext<RepApi | null>(null)

export function RepApiProvider({ api, children }: { api: RepApi; children: ReactNode }) {
  return <RepApiContext.Provider value={api}>{children}</RepApiContext.Provider>
}

export function useRepApi(): RepApi {
  const api = useContext(RepApiContext)
  if (!api) throw new Error('useRepApi needs a RepApiProvider.')
  return api
}

/** Query keys, so a pull to refresh or a sign-out can clear them together. */
export const queryKeys = {
  all: ['me'] as const,
  profile: ['me', 'profile'] as const,
  leads: (search: string) => ['me', 'leads', search] as const,
  deals: ['me', 'deals'] as const,
  earnings: ['me', 'earnings'] as const,
  payouts: ['me', 'payouts'] as const,
  payout: (proxy: string) => ['me', 'payouts', proxy] as const,
}

export function useProfile() {
  const api = useRepApi()
  return useQuery({ queryKey: queryKeys.profile, queryFn: () => api.getProfile() })
}

export function useLeads(search = '') {
  const api = useRepApi()
  const term = search.trim()
  return useQuery({ queryKey: queryKeys.leads(term), queryFn: () => api.getLeads(term || undefined) })
}

export function useDeals() {
  const api = useRepApi()
  return useQuery({ queryKey: queryKeys.deals, queryFn: () => api.getDeals() })
}

export function useEarnings() {
  const api = useRepApi()
  return useQuery({ queryKey: queryKeys.earnings, queryFn: () => api.getEarnings() })
}

export function usePayouts() {
  const api = useRepApi()
  return useQuery({ queryKey: queryKeys.payouts, queryFn: () => api.getPayouts() })
}

export function usePayout(proxy: string) {
  const api = useRepApi()
  return useQuery({ queryKey: queryKeys.payout(proxy), queryFn: () => api.getPayout(proxy), enabled: !!proxy })
}
