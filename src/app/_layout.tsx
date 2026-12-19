import { useMemo, useState, type ReactNode } from 'react'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { QueryClient } from '@tanstack/react-query'
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client'
import { config, missingSettings } from '../config'
import { AuthProvider } from '../auth/AuthProvider'
import { AuthContext, mockAuth, useAuth } from '../auth/authContext'
import { createApiClient } from '../core/apiClient'
import { ApiError } from '../core/envelope'
import { createMockRepApi } from '../core/mockRepApi'
import { RepApiProvider } from '../core/queries'
import { createHttpRepApi } from '../core/repApi'
import { queryCacheBuster, queryCacheMaxAgeMs, queryPersister } from '../storage/queryCache'
import { Card, Screen, styles } from '../ui/components'
import { colors } from '../ui/theme'
import { Text } from 'react-native'

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        gcTime: queryCacheMaxAgeMs,
        // Offline or signed out: keep showing the cached copy instead of retrying forever.
        retry: (count, error) => !(error instanceof ApiError && error.status >= 400 && error.status < 500) && count < 2,
        networkMode: 'offlineFirst',
      },
    },
  })
}

/** Builds the API the screens use: sample data in a mock build, else the real API with the user's token. */
function ApiLayer({ children }: { children: ReactNode }) {
  const auth = useAuth()
  const api = useMemo(
    () =>
      config.useMockApi
        ? createMockRepApi()
        : createHttpRepApi(
            createApiClient({
              baseUrl: config.apiBaseUrl,
              getAccessToken: () => auth.getAccessToken(),
              onUnauthorized: () => void auth.signOut(),
            }),
          ),
    // getAccessToken and signOut read the current session, so the API does not need rebuilding on every change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
  return <RepApiProvider api={api}>{children}</RepApiProvider>
}

function Navigation() {
  const header = { headerStyle: { backgroundColor: colors.navy }, headerTintColor: '#FFFFFF', headerTitleStyle: { fontWeight: '700' as const } }
  return (
    <Stack screenOptions={header}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="sign-in" options={{ headerShown: false }} />
      <Stack.Screen name="callback" options={{ headerShown: false }} />
      <Stack.Screen name="leads/[leadId]" options={{ title: 'Lead' }} />
      <Stack.Screen name="payouts/[proxy]" options={{ title: 'Payout' }} />
      <Stack.Screen name="profile" options={{ title: 'Profile' }} />
    </Stack>
  )
}

export default function RootLayout() {
  const [queryClient] = useState(makeQueryClient)
  const missing = missingSettings()

  if (missing.length > 0) {
    return (
      <Screen>
        <Card>
          <Text style={styles.title}>This build is missing its settings</Text>
          <Text style={styles.subtitle}>Set {missing.join(' and ')} (see .env.example), or EXPO_PUBLIC_USE_MOCK_API=true for sample data.</Text>
        </Card>
      </Screen>
    )
  }

  const content = (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{ persister: queryPersister, buster: queryCacheBuster, maxAge: queryCacheMaxAgeMs }}
    >
      <ApiLayer>
        <StatusBar style="light" />
        <Navigation />
      </ApiLayer>
    </PersistQueryClientProvider>
  )

  return config.useMockApi ? <AuthContext.Provider value={mockAuth}>{content}</AuthContext.Provider> : <AuthProvider>{content}</AuthProvider>
}
