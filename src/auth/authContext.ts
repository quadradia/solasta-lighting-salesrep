import { createContext, useContext } from 'react'
import type { AuthUser } from './claims'

export type AuthStatus = 'loading' | 'signedOut' | 'signedIn'

/** What the screens use. Web (oidc-client-ts, redirect) and native (expo-auth-session) both provide it. */
export interface AuthContextValue {
  status: AuthStatus
  user: AuthUser | null
  /** The last sign-in failure, to show on the sign-in screen. */
  error: string | null
  signIn(): Promise<void>
  signOut(): Promise<void>
  /** A fresh access token (renewed when it is about to expire), or null when signed out. */
  getAccessToken(): Promise<string | null>
  /** Web only: finishes the sign-in redirect on /callback. Native resolves at once. */
  completeSignIn(): Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth needs an AuthProvider.')
  return value
}

/** Signed-out stand-in used by the mock build, which needs no sign-in. */
export const mockAuth: AuthContextValue = {
  status: 'signedIn',
  user: { sub: 'demo', name: 'Jordan Rivera (sample data)' },
  error: null,
  signIn: async () => {},
  signOut: async () => {},
  getAccessToken: async () => null,
  completeSignIn: async () => {},
}
