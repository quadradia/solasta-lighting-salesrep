import { router } from 'expo-router'
import { Text, View } from 'react-native'
import { formatDate, formatMoney } from '../../core/format'
import { usePayouts } from '../../core/queries'
import { Badge, Card, Empty, ErrorView, Loading, Screen, styles } from '../../ui/components'

export default function PayoutsScreen() {
  const payouts = usePayouts()
  return (
    <Screen refreshing={payouts.isRefetching} onRefresh={() => void payouts.refetch()}>
      {payouts.isPending ? <Loading /> : null}
      {payouts.error && !payouts.data ? <ErrorView error={payouts.error} onRetry={() => void payouts.refetch()} /> : null}
      {payouts.data?.length === 0 ? <Empty>No payouts yet.</Empty> : null}
      {payouts.data?.map((payout) => (
        <Card key={payout.proxy} onPress={() => router.push(`/payouts/${encodeURIComponent(payout.proxy)}`)}>
          <View style={styles.between}>
            <Text style={styles.title}>{formatMoney(payout.total)}</Text>
            <Badge tone={payout.status === 'Paid' ? 'good' : payout.status === 'Void' ? 'neutral' : 'warn'}>
              {payout.status === 'Draft' ? 'Being prepared' : payout.status}
            </Badge>
          </View>
          <Text style={styles.subtitle}>
            {[payout.paidDate ? formatDate(payout.paidDate) : null, payout.method, `${payout.earningCount} ${payout.earningCount === 1 ? 'item' : 'items'}`]
              .filter(Boolean)
              .join(' · ')}
          </Text>
        </Card>
      ))}
    </Screen>
  )
}
