import { Text, View } from 'react-native'
import { earningKindLabel, earningTiming } from '../core/commission'
import { formatDate, formatMoney } from '../core/format'
import type { Earning } from '../core/types'
import { Badge, styles } from './components'
import { earningTone } from './tones'

export function EarningRow({ earning }: { earning: Earning }) {
  return (
    <View style={{ gap: 2 }}>
      <View style={styles.between}>
        <Text style={[styles.rowValue, styles.strong, { textAlign: 'left', flexShrink: 1 }]}>{earningKindLabel(earning.kind)}</Text>
        <Text style={[styles.rowValue, styles.strong]}>{formatMoney(earning.amount)}</Text>
      </View>
      <View style={styles.between}>
        <Text style={[styles.subtitle, { flexShrink: 1 }]}>{[earning.leadName, formatDate(earning.earnedDate)].filter(Boolean).join(' · ')}</Text>
        <Badge tone={earningTone(earning.status, earning.isPayable, earning.amount)}>{earningTiming(earning, formatDate)}</Badge>
      </View>
    </View>
  )
}
