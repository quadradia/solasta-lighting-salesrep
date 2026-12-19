import { router } from 'expo-router'
import { Text, View } from 'react-native'
import { formatMoney } from '../../core/format'
import { useEarnings, useProfile } from '../../core/queries'
import { Card, Empty, ErrorView, Loading, Row, Screen, SectionTitle, styles } from '../../ui/components'
import { EarningRow } from '../../ui/EarningRow'

export default function PayScreen() {
  const profile = useProfile()
  const earnings = useEarnings()
  const summary = profile.data?.earnings
  const refreshing = profile.isRefetching || earnings.isRefetching
  const refresh = () => {
    void profile.refetch()
    void earnings.refetch()
  }

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      {profile.error && !profile.data ? <ErrorView error={profile.error} onRetry={refresh} /> : null}
      {summary ? (
        <Card>
          <Text style={styles.subtitle}>Payable now</Text>
          <Text style={styles.big}>{formatMoney(summary.payableNow)}</Text>
          <Row label="Payable later (held)" value={formatMoney(summary.payableLater)} />
          <Row label="Pending" value={formatMoney(summary.pending)} />
          <Row label="Paid to date" value={formatMoney(summary.paid)} />
        </Card>
      ) : profile.isPending ? (
        <Loading />
      ) : null}

      <SectionTitle>Earnings</SectionTitle>
      {earnings.isPending ? <Loading /> : null}
      {earnings.error && !earnings.data ? <ErrorView error={earnings.error} onRetry={refresh} /> : null}
      {earnings.data?.length === 0 ? <Empty>No earnings yet. Commission appears here as customers pay.</Empty> : null}
      {earnings.data?.map((earning) => (
        <Card key={earning.proxy} onPress={earning.leadId ? () => router.push(`/leads/${earning.leadId}`) : undefined}>
          <EarningRow earning={earning} />
          {earning.description ? (
            <View>
              <Text style={styles.subtitle}>{earning.description}</Text>
            </View>
          ) : null}
        </Card>
      ))}
    </Screen>
  )
}
