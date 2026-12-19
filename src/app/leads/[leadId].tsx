import { Stack, useLocalSearchParams } from 'expo-router'
import { Linking, Text, View } from 'react-native'
import { formatMoney, formatPercent, formatPlace, phoneHref } from '../../core/format'
import { useDeals, useLeads } from '../../core/queries'
import { Button, Card, Empty, ErrorView, Loading, Row, Screen, SectionTitle, styles } from '../../ui/components'
import { DealCard } from '../../ui/DealCard'
import { space } from '../../ui/theme'

export default function LeadScreen() {
  const { leadId } = useLocalSearchParams<{ leadId: string }>()
  const id = Number(leadId)
  // There is no single-lead endpoint: the list is small and already cached for the Leads tab.
  const leads = useLeads()
  const deals = useDeals()
  const lead = leads.data?.find((item) => item.leadId === id)
  const leadDeals = deals.data?.filter((deal) => deal.leadId === id) ?? []
  const refresh = () => {
    void leads.refetch()
    void deals.refetch()
  }

  if (leads.isPending) return <Loading />
  if (leads.error && !leads.data) {
    return (
      <Screen>
        <ErrorView error={leads.error} onRetry={refresh} />
      </Screen>
    )
  }
  if (!lead) {
    return (
      <Screen>
        <Empty>This lead is not one of yours, or it was removed.</Empty>
      </Screen>
    )
  }

  const tel = phoneHref(lead.phone)
  const sms = phoneHref(lead.phone, 'sms')
  const place = formatPlace(lead.city, lead.state)

  return (
    <Screen refreshing={leads.isRefetching || deals.isRefetching} onRefresh={refresh}>
      <Stack.Screen options={{ title: lead.name }} />
      <Card>
        <Text style={styles.title}>{lead.name}</Text>
        {lead.disposition ? <Row label="Status" value={lead.disposition} /> : null}
        {place ? <Row label="City" value={place} /> : null}
        {lead.phone ? <Row label="Phone" value={lead.phone} /> : null}
        {lead.email ? <Row label="Email" value={lead.email} /> : null}
        <Row label="Your role" value={lead.isOwner ? 'Owner' : 'Credited'} />
        {lead.splitPercent !== undefined && lead.splitPercent !== null ? (
          <Row label="Your share" value={formatPercent(lead.splitPercent)} />
        ) : null}
        <View style={{ flexDirection: 'row', gap: space.sm, flexWrap: 'wrap', marginTop: space.sm }}>
          {tel ? <Button title="Call" onPress={() => void Linking.openURL(tel)} /> : null}
          {sms ? <Button title="Text" variant="secondary" onPress={() => void Linking.openURL(sms)} /> : null}
          {lead.email ? (
            <Button title="Email" variant="secondary" onPress={() => void Linking.openURL(`mailto:${lead.email}`)} />
          ) : null}
        </View>
      </Card>

      {lead.latestQuoteNumber ? (
        <>
          <SectionTitle>Latest quote</SectionTitle>
          <Card>
            <Row label="Quote" value={lead.latestQuoteNumber} />
            {lead.latestQuoteStatus ? <Row label="Status" value={lead.latestQuoteStatus} /> : null}
            <Row label="Total" value={formatMoney(lead.latestQuoteTotal)} strong />
          </Card>
        </>
      ) : null}

      {leadDeals.length > 0 ? <SectionTitle>Your commission</SectionTitle> : null}
      {deals.error && !deals.data ? <ErrorView error={deals.error} onRetry={refresh} /> : null}
      {leadDeals.map((deal) => (
        <DealCard key={deal.quoteProxy} deal={deal} />
      ))}
    </Screen>
  )
}
