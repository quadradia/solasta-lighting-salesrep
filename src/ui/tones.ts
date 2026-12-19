import type { DealStage } from '../core/commission'

export function earningTone(status: string, isPayable: boolean, amount: number): 'good' | 'warn' | 'bad' | 'neutral' {
  if (amount < 0) return 'bad'
  if (status === 'Paid') return 'good'
  if (status === 'Void') return 'neutral'
  if (status === 'Approved' && isPayable) return 'good'
  return 'warn'
}

export function dealTone(stage: DealStage): 'good' | 'warn' | 'neutral' {
  return stage === 'PaidInFull' ? 'good' : stage === 'AwaitingDeposit' ? 'neutral' : 'warn'
}
