import { useLocalSearchParams } from 'expo-router'
import { Text } from 'react-native'
import { formatDate, formatMoney } from '../../core/format'
import { usePayout } from '../../core/queries'
import { Card, ErrorView, Loading, Row, Screen, SectionTitle, styles } from '../../ui/components'
import { EarningRow } from '../../ui/EarningRow'

export default function PayoutScreen() {
  const { proxy } = useLocalSearchParams<{ proxy: string }>()
  const payout = usePayout(proxy ?? '')
  const data = payout.data

  return (
    <Screen refreshing={payout.isRefetching} onRefresh={() => void payout.refetch()}>
      {payout.isPending ? <Loading /> : null}
      {payout.error && !data ? <ErrorView error={payout.error} onRetry={() => void payout.refetch()} /> : null}
      {data ? (
        <>
          <Card>
            <Text style={styles.big}>{formatMoney(data.total)}</Text>
            <Row label="Status" value={data.status === 'Draft' ? 'Being prepared' : data.status} />
            {data.paidDate ? <Row label="Paid on" value={formatDate(data.paidDate)} /> : null}
            <Row label="Method" value={data.method} />
            {data.reference ? <Row label="Reference" value={data.reference} /> : null}
            {data.periodStart || data.periodEnd ? (
              <Row label="Period" value={`${formatDate(data.periodStart)} to ${formatDate(data.periodEnd)}`} />
            ) : null}
            {data.total < 0 ? <Text style={styles.subtitle}>A negative payout records you paying back a chargeback.</Text> : null}
            {data.notes ? <Text style={styles.subtitle}>{data.notes}</Text> : null}
          </Card>
          <SectionTitle>What it paid</SectionTitle>
          {(data.earnings ?? []).map((earning) => (
            <Card key={earning.proxy}>
              <EarningRow earning={earning} />
            </Card>
          ))}
        </>
      ) : null}
    </Screen>
  )
}
