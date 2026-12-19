/**
 * Build-time settings from EXPO_PUBLIC_* variables (see .env.example). Every value here ships in the app bundle, so
 * none of them may be a secret. Expo inlines `process.env.EXPO_PUBLIC_*` only when written out in full like below.
 */
function trimSlash(value: string | undefined): string {
  return (value ?? '').trim().replace(/\/+$/, '')
}

export const config = {
  /** NOAH Identity Server that issues the tokens. */
  oidcAuthority: trimSlash(process.env.EXPO_PUBLIC_OIDC_AUTHORITY),
  /** Public PKCE client for this app on the Identity Server. */
  oidcClientId: process.env.EXPO_PUBLIC_OIDC_CLIENT_ID || 'solasta-sales-rep',
  /** Scopes; `workforce` is what the API's TeamMember policy accepts besides staff's `solasta-api`. */
  oidcScope: process.env.EXPO_PUBLIC_OIDC_SCOPE || 'openid profile email workforce offline_access',
  /** Solasta Lighting DealerTenant proxy, sent as acr_values=tenant:<proxy> so tokens carry tenant_id. */
  oidcTenant: process.env.EXPO_PUBLIC_OIDC_TENANT || undefined,
  /** Solasta API base URL, no trailing slash. */
  apiBaseUrl: trimSlash(process.env.EXPO_PUBLIC_API_BASE_URL),
  /** `true` runs every screen on sample data with no sign-in (demos and development before the API is up). */
  useMockApi: process.env.EXPO_PUBLIC_USE_MOCK_API === 'true',
}

/** The settings that are missing for a real (non-mock) build, to show instead of a broken sign-in. */
export function missingSettings(): string[] {
  if (config.useMockApi) return []
  const missing: string[] = []
  if (!config.oidcAuthority) missing.push('EXPO_PUBLIC_OIDC_AUTHORITY')
  if (!config.apiBaseUrl) missing.push('EXPO_PUBLIC_API_BASE_URL')
  return missing
}
