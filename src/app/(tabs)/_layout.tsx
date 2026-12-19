import { Ionicons } from '@expo/vector-icons'
import { Link, Redirect } from 'expo-router'
import { Tabs } from 'expo-router/js-tabs'
import { Pressable, type ColorValue } from 'react-native'
import { useAuth } from '../../auth/authContext'
import { Loading } from '../../ui/components'
import { colors } from '../../ui/theme'

type IconName = keyof typeof Ionicons.glyphMap

function icon(name: IconName) {
  return ({ color, size }: { color: ColorValue; size: number }) => <Ionicons name={name} color={color as string} size={size} />
}

function ProfileButton() {
  return (
    <Link href="/profile" asChild>
      <Pressable accessibilityLabel="Profile" hitSlop={12} style={{ paddingHorizontal: 16 }}>
        <Ionicons name="person-circle-outline" size={26} color="#FFFFFF" />
      </Pressable>
    </Link>
  )
}

export default function TabsLayout() {
  const auth = useAuth()
  if (auth.status === 'loading') return <Loading />
  if (auth.status === 'signedOut') return <Redirect href="/sign-in" />

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.navy },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: { fontWeight: '700' },
        headerRight: () => <ProfileButton />,
        tabBarActiveTintColor: colors.navy,
        tabBarInactiveTintColor: colors.muted,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Leads', tabBarIcon: icon('people-outline') }} />
      <Tabs.Screen name="deals" options={{ title: 'Deals', tabBarIcon: icon('document-text-outline') }} />
      <Tabs.Screen name="pay" options={{ title: 'Pay', tabBarIcon: icon('cash-outline') }} />
      <Tabs.Screen name="payouts" options={{ title: 'Payouts', tabBarIcon: icon('wallet-outline') }} />
    </Tabs>
  )
}
