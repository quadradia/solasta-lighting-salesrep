import { Text, View } from 'react-native'
import { commissionTotals, dealStage, dealStageLabels } from '../core/commission'
import { formatDate, formatMoney, formatPercent } from '../core/format'
import type { MyDeal } from '../core/types'
import { Badge, Card, Row, styles } from './components'
import { dealTone } from './tones'

/** A signed deal and the rep's own commission on it. */
export function DealCard({ deal, onPress }: { deal: MyDeal; onPress?: () => void }) {
  const stage = dealStage(deal)
  const totals = commissionTotals(deal)
  const split = deal.commission?.splitPercent
  return (
    <Card onPress={onPress}>
      <View style={styles.between}>
        <Text style={styles.title}>{deal.leadName ?? deal.quoteNumber}</Text>
        <Badge tone={dealTone(stage)}>{dealStageLabels[stage]}</Badge>
      </View>
      <Text style={styles.subtitle}>
        {deal.quoteNumber} · signed {formatDate(deal.signedDate)}
        {split !== undefined && split !== 1 ? ` · your share ${formatPercent(split)}` : ''}
      </Text>
      <Row label="Sold (before tax)" value={formatMoney(deal.soldSubtotal)} />
      <Row label="Customer paid" value={formatMoney(deal.amountPaid)} />
      {deal.commission ? (
        <>
          <Row label="Your commission + bonus" value={formatMoney(totals.expected)} strong />
          <Row label="Earned so far" value={formatMoney(totals.earned)} />
          <Row label="Paid to you" value={formatMoney(totals.paid)} />
        </>
      ) : (
        <Text style={styles.subtitle}>This deal is credited to someone else now.</Text>
      )}
      {stage === 'RescissionHold' && deal.rescissionEnds ? (
        <Text style={styles.subtitle}>Final commission and bonus are payable after {formatDate(deal.rescissionEnds)}.</Text>
      ) : null}
    </Card>
  )
}
