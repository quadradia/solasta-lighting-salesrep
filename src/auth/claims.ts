/** The signed-in person as the app shows them. */
export interface AuthUser {
  sub: string
  name?: string
  email?: string
  /** DealerTenant proxy the token is for. */
  tenantId?: string
}

/** Returns the claims of a JWT without verifying it (the API verifies; this only drives the UI). */
export function decodeJwtPayload(token: string | null | undefined): Record<string, unknown> {
  const part = token?.split('.')[1]
  if (!part) return {}
  try {
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4)
    const binary = atob(padded)
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0))
    return JSON.parse(new TextDecoder().decode(bytes)) as Record<string, unknown>
  } catch {
    return {}
  }
}

function text(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value : undefined
}

/** The user from an ID token's (or access token's) claims; null without a `sub`. */
export function userFromClaims(claims: Record<string, unknown>): AuthUser | null {
  const sub = text(claims.sub)
  if (!sub) return null
  const fullName = [text(claims.given_name), text(claims.family_name)].filter(Boolean).join(' ')
  return {
    sub,
    name: text(claims.name) ?? (fullName || undefined),
    email: text(claims.email),
    tenantId: text(claims.tenant_id),
  }
}

/** True when a token expiring at `expiresAt` (seconds since 1970) is gone or within `skewSeconds` of going. */
export function isExpiring(expiresAt: number | undefined, nowMs: number = Date.now(), skewSeconds = 60): boolean {
  if (!expiresAt) return true
  return expiresAt * 1000 - skewSeconds * 1000 <= nowMs
}
