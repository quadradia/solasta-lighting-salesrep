import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  AuthRequest,
  exchangeCodeAsync,
  fetchDiscoveryAsync,
  makeRedirectUri,
  refreshAsync,
  ResponseType,
  type DiscoveryDocument,
} from 'expo-auth-session'
import * as WebBrowser from 'expo-web-browser'
import { config } from '../config'
import { keyValueStore } from '../storage/keyValueStore'
import { AuthContext, type AuthContextValue, type AuthStatus } from './authContext'
import { decodeJwtPayload, isExpiring, userFromClaims, type AuthUser } from './claims'

WebBrowser.maybeCompleteAuthSession()

/** What is kept in the Keychain / Keystore between launches. */
interface StoredTokens {
  accessToken: string
  refreshToken?: string
  idToken?: string
  /** Seconds since 1970. */
  expiresAt?: number
}

const TOKEN_KEY = 'solasta.auth.tokens'

/** Native sign-in (iOS and Android builds): the system browser with PKCE, tokens in SecureStore. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading')
  const [user, setUser] = useState<AuthUser | null>(null)
  const [error, setError] = useState<string | null>(null)
  const tokens = useRef<StoredTokens | null>(null)
  const discovery = useRef<DiscoveryDocument | null>(null)
  const refreshing = useRef<Promise<string | null> | null>(null)

  const redirectUri = useMemo(() => makeRedirectUri({ scheme: 'solastarep', path: 'callback' }), [])

  const getDiscovery = useCallback(async () => {
    discovery.current ??= await fetchDiscoveryAsync(config.oidcAuthority)
    return discovery.current
  }, [])

  const save = useCallback(async (next: StoredTokens | null) => {
    tokens.current = next
    if (next) await keyValueStore.set(TOKEN_KEY, JSON.stringify(next))
    else await keyValueStore.remove(TOKEN_KEY)
    const claims = next ? { ...decodeJwtPayload(next.accessToken), ...decodeJwtPayload(next.idToken) } : {}
    const nextUser = next ? userFromClaims(claims) : null
    setUser(nextUser)
    setStatus(nextUser ? 'signedIn' : 'signedOut')
  }, [])

  const refresh = useCallback(async (): Promise<string | null> => {
    const current = tokens.current
    if (!current?.refreshToken) return null
    try {
      const response = await refreshAsync(
        { clientId: config.oidcClientId, refreshToken: current.refreshToken },
        await getDiscovery(),
      )
      await save({
        accessToken: response.accessToken,
        refreshToken: response.refreshToken ?? current.refreshToken,
        idToken: response.idToken ?? current.idToken,
        expiresAt: response.expiresIn ? response.issuedAt + response.expiresIn : undefined,
      })
      return response.accessToken
    } catch {
      await save(null)
      return null
    }
  }, [getDiscovery, save])

  useEffect(() => {
    keyValueStore
      .get(TOKEN_KEY)
      .then(async (raw) => {
        const stored = raw ? (JSON.parse(raw) as StoredTokens) : null
        tokens.current = stored
        if (stored && isExpiring(stored.expiresAt)) await refresh()
        else await save(stored)
      })
      .catch(() => save(null))
  }, [refresh, save])

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      error,
      signIn: async () => {
        setError(null)
        try {
          const doc = await getDiscovery()
          const request = new AuthRequest({
            clientId: config.oidcClientId,
            redirectUri,
            responseType: ResponseType.Code,
            scopes: config.oidcScope.split(' '),
            usePKCE: true,
            extraParams: config.oidcTenant ? { acr_values: `tenant:${config.oidcTenant}` } : undefined,
          })
          const result = await request.promptAsync(doc)
          if (result.type !== 'success') {
            if (result.type === 'error') setError(result.error?.message ?? 'Sign-in failed.')
            return
          }
          const response = await exchangeCodeAsync(
            {
              clientId: config.oidcClientId,
              code: result.params.code,
              redirectUri,
              extraParams: request.codeVerifier ? { code_verifier: request.codeVerifier } : undefined,
            },
            doc,
          )
          await save({
            accessToken: response.accessToken,
            refreshToken: response.refreshToken,
            idToken: response.idToken,
            expiresAt: response.expiresIn ? response.issuedAt + response.expiresIn : undefined,
          })
        } catch (e) {
          setError(e instanceof Error ? e.message : 'Sign-in failed.')
        }
      },
      signOut: async () => {
        await save(null)
      },
      getAccessToken: async () => {
        const current = tokens.current
        if (!current) return null
        if (!isExpiring(current.expiresAt)) return current.accessToken
        refreshing.current ??= refresh().finally(() => {
          refreshing.current = null
        })
        return refreshing.current
      },
      completeSignIn: async () => {},
    }),
    [status, user, error, getDiscovery, redirectUri, save, refresh],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
