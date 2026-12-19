import { useEffect, useState } from 'react'
import { router } from 'expo-router'
import { StyleSheet, Text, TextInput, View } from 'react-native'
import { formatMoney, formatPercent, formatPlace } from '../../core/format'
import { useLeads } from '../../core/queries'
import type { MyLead } from '../../core/types'
import { Badge, Card, Empty, ErrorView, Loading, Screen, styles } from '../../ui/components'
import { colors, radius, space } from '../../ui/theme'

function useDebounced(value: string, ms = 300) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), ms)
    return () => clearTimeout(timer)
  }, [value, ms])
  return debounced
}

function LeadCard({ lead }: { lead: MyLead }) {
  const share = lead.isOwner && (lead.splitPercent ?? 1) === 1 ? 'Owner' : lead.splitPercent ? `${formatPercent(lead.splitPercent)} share` : 'Owner'
  return (
    <Card onPress={() => router.push(`/leads/${lead.leadId}`)}>
      <View style={styles.between}>
        <Text style={styles.title}>{lead.name}</Text>
        {lead.disposition ? <Badge tone={lead.disposition === 'Won' ? 'good' : lead.disposition === 'Lost' ? 'bad' : 'neutral'}>{lead.disposition}</Badge> : null}
      </View>
      <Text style={styles.subtitle}>{[formatPlace(lead.city, lead.state), share].filter(Boolean).join(' · ')}</Text>
      {lead.latestQuoteNumber ? (
        <Text style={styles.subtitle}>
          {lead.latestQuoteNumber} · {lead.latestQuoteStatus} · {formatMoney(lead.latestQuoteTotal)}
        </Text>
      ) : null}
    </Card>
  )
}

export default function LeadsScreen() {
  const [search, setSearch] = useState('')
  const term = useDebounced(search)
  const leads = useLeads(term)

  return (
    <Screen refreshing={leads.isRefetching} onRefresh={() => void leads.refetch()}>
      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder="Search name, phone, email or city"
        placeholderTextColor={colors.muted}
        autoCorrect={false}
        style={local.search}
      />
      {leads.isPending ? <Loading /> : null}
      {leads.error && !leads.data ? <ErrorView error={leads.error} onRetry={() => void leads.refetch()} /> : null}
      {leads.data?.length === 0 ? <Empty>{term ? 'No leads match.' : 'No leads yet. Leads you own or are credited on show here.'}</Empty> : null}
      {leads.data?.map((lead) => <LeadCard key={lead.leadId} lead={lead} />)}
    </Screen>
  )
}

const local = StyleSheet.create({
  search: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    fontSize: 16,
    color: colors.text,
  },
})
