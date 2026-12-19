import { router } from 'expo-router'
import { useDeals } from '../../core/queries'
import { Empty, ErrorView, Loading, Screen } from '../../ui/components'
import { DealCard } from '../../ui/DealCard'

export default function DealsScreen() {
  const deals = useDeals()
  return (
    <Screen refreshing={deals.isRefetching} onRefresh={() => void deals.refetch()}>
      {deals.isPending ? <Loading /> : null}
      {deals.error && !deals.data ? <ErrorView error={deals.error} onRetry={() => void deals.refetch()} /> : null}
      {deals.data?.length === 0 ? <Empty>No signed deals yet.</Empty> : null}
      {deals.data?.map((deal) => (
        <DealCard key={deal.quoteProxy} deal={deal} onPress={() => router.push(`/leads/${deal.leadId}`)} />
      ))}
    </Screen>
  )
}
