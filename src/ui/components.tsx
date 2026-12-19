import type { ReactNode } from 'react'
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native'
import { ApiError } from '../core/envelope'
import { colors, radius, space } from './theme'

/** A scrolling page with pull to refresh. */
export function Screen({ children, refreshing, onRefresh }: { children: ReactNode; refreshing?: boolean; onRefresh?: () => void }) {
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.screenContent}
      refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} /> : undefined}
    >
      {children}
    </ScrollView>
  )
}

export function Card({ children, style, onPress }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  if (onPress) {
    return (
      <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed, style]}>
        {children}
      </Pressable>
    )
  }
  return <View style={[styles.card, style]}>{children}</View>
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <Text style={styles.sectionTitle}>{children}</Text>
}

/** A label on the left and a value on the right. */
export function Row({ label, value, strong }: { label: string; value: ReactNode; strong?: boolean }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, strong && styles.strong]}>{value}</Text>
    </View>
  )
}

type Tone = 'good' | 'warn' | 'bad' | 'neutral'

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: Tone }) {
  const tones = {
    good: [colors.goodBg, colors.good],
    warn: [colors.warnBg, colors.warn],
    bad: [colors.badBg, colors.bad],
    neutral: [colors.neutralBg, colors.muted],
  } as const
  const [background, color] = tones[tone]
  return (
    <View style={[styles.badge, { backgroundColor: background }]}>
      <Text style={[styles.badgeText, { color }]}>{children}</Text>
    </View>
  )
}

export function Button({ title, onPress, variant = 'primary', disabled }: { title: string; onPress: () => void; variant?: 'primary' | 'secondary'; disabled?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, variant === 'secondary' && styles.buttonSecondary, (pressed || disabled) && styles.pressed]}
    >
      <Text style={[styles.buttonText, variant === 'secondary' && styles.buttonTextSecondary]}>{title}</Text>
    </Pressable>
  )
}

export function Loading() {
  return (
    <View style={styles.center}>
      <ActivityIndicator color={colors.primary} />
    </View>
  )
}

export function Empty({ children }: { children: ReactNode }) {
  return <Text style={styles.empty}>{children}</Text>
}

/** A failed load, with the error and trace ids the office can look up in the API logs. */
export function ErrorView({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const apiError = error instanceof ApiError ? error : undefined
  const message = apiError ? apiError.details.join('\n') : error instanceof Error ? error.message : 'Something went wrong.'
  return (
    <Card style={styles.errorCard}>
      <Text style={styles.errorText}>{message}</Text>
      {apiError?.errorId || apiError?.traceId ? (
        <Text selectable style={styles.errorIds}>
          {[apiError.errorId && `Error ID ${apiError.errorId}`, apiError.traceId && `Trace ID ${apiError.traceId}`].filter(Boolean).join('\n')}
        </Text>
      ) : null}
      {onRetry ? <Button title="Try again" variant="secondary" onPress={onRetry} /> : null}
    </Card>
  )
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  screenContent: { padding: space.lg, gap: space.md, paddingBottom: space.xl * 2, width: '100%', maxWidth: 720, alignSelf: 'center' },
  card: { backgroundColor: colors.card, borderRadius: radius, padding: space.lg, gap: space.sm, borderWidth: 1, borderColor: colors.border },
  pressed: { opacity: 0.7 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.5, marginTop: space.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: space.md },
  rowLabel: { color: colors.muted, fontSize: 15, flexShrink: 1 },
  rowValue: { color: colors.text, fontSize: 15, textAlign: 'right' },
  strong: { fontWeight: '700' },
  title: { fontSize: 17, fontWeight: '700', color: colors.text },
  subtitle: { fontSize: 14, color: colors.muted },
  big: { fontSize: 28, fontWeight: '800', color: colors.text },
  badge: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: space.sm, paddingVertical: 2 },
  badgeText: { fontSize: 12, fontWeight: '700' },
  button: { backgroundColor: colors.primary, borderRadius: radius, paddingVertical: space.md, paddingHorizontal: space.lg, alignItems: 'center' },
  buttonSecondary: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  buttonText: { color: colors.primaryText, fontWeight: '700', fontSize: 16 },
  buttonTextSecondary: { color: colors.text },
  center: { padding: space.xl, alignItems: 'center', justifyContent: 'center' },
  empty: { color: colors.muted, textAlign: 'center', padding: space.xl },
  errorCard: { borderColor: colors.bad, backgroundColor: colors.badBg },
  errorText: { color: colors.bad, fontSize: 15 },
  errorIds: { color: colors.muted, fontSize: 12, fontFamily: 'monospace' },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.sm },
})
