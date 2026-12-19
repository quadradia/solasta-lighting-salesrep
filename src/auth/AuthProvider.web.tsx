import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { UserManager, WebStorageStateStore, type User } from 'oidc-client-ts'
import { config } from '../config'
import { AuthContext, type AuthContextValue, type AuthStatus } from './authContext'
import { decodeJwtPayload, userFromClaims, type AuthUser } from './claims'

/**
 * Web sign-in: authorization code + PKCE with a full-page redirect. A popup would break in an installed PWA on
 * iPhone, which opens it in Safari with no way back. Tokens are kept in localStorage so an installed app stays
 * signed in between launches (sessionStorage is cleared each time iOS closes it); refresh tokens rotate.
 */
function createUserManager(): UserManager {
  return new UserManager({
    authority: config.oidcAuthority,
    client_id: config.oidcClientId,
    redirect_uri: `${window.location.origin}/callback`,
    post_logout_redirect_uri: `${window.location.origin}/`,
    response_type: 'code',
    scope: config.oidcScope,
    automaticSilentRenew: true,
    userStore: new WebStorageStateStore({ store: window.localStorage }),
    extraQueryParams: config.oidcTenant ? { acr_values: `tenant:${config.oidcTenant}` } : undefined,
  })
}

function toAuthUser(user: User): AuthUser | null {
  return userFromClaims({ ...decodeJwtPayload(user.access_token), ...user.profile })
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const managerRef = useRef<UserManager | null>(null)
  if (!managerRef.current) managerRef.current = createUserManager()
  const manager = managerRef.current

  const [status, setStatus] = useState<AuthStatus>('loading')
  const [user, setUser] = useState<AuthUser | null>(null)
  const [error, setError] = useState<string | null>(null)

  const apply = useCallback((next: User | null) => {
    if (next && !next.expired) {
      setUser(toAuthUser(next))
      setStatus('signedIn')
    } else {
      setUser(null)
      setStatus('signedOut')
    }
  }, [])

  useEffect(() => {
    let active = true
    const onLoaded = (next: User) => {
      if (active) apply(next)
    }
    const onUnloaded = () => {
      if (active) apply(null)
    }
    manager.events.addUserLoaded(onLoaded)
    manager.events.addUserUnloaded(onUnloaded)
    manager.events.addSilentRenewError(onUnloaded)

    // /callback finishes the redirect itself; everywhere else restore the stored session, renewing it if needed.
    if (window.location.pathname !== '/callback') {
      manager
        .getUser()
        .then(async (stored) => {
          if (stored?.expired && stored.refresh_token) return manager.signinSilent().catch(() => null)
          return stored
        })
        .then((current) => active && apply(current))
        .catch(() => active && apply(null))
    }
    return () => {
      active = false
      manager.events.removeUserLoaded(onLoaded)
      manager.events.removeUserUnloaded(onUnloaded)
      manager.events.removeSilentRenewError(onUnloaded)
    }
  }, [manager, apply])

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      error,
      signIn: async () => {
        setError(null)
        await manager.signinRedirect()
      },
      signOut: async () => {
        await manager.removeUser()
        apply(null)
      },
      getAccessToken: async () => {
        const current = await manager.getUser()
        if (!current) return null
        if (!current.expired) return current.access_token
        const renewed = await manager.signinSilent().catch(() => null)
        return renewed?.access_token ?? null
      },
      completeSignIn: async () => {
        try {
          apply(await manager.signinRedirectCallback())
        } catch (e) {
          setError(e instanceof Error ? e.message : 'Sign-in failed.')
          apply(null)
        }
      },
    }),
    [status, user, error, manager, apply],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
