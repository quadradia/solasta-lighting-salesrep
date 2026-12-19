import { ApiError, unwrapEnvelope } from './envelope'

export type Query = Record<string, string | number | boolean | undefined | null>

export interface ApiClientOptions {
  baseUrl: string
  /** The signed-in user's access token, refreshed when needed; null when signed out. */
  getAccessToken: () => Promise<string | null>
  /** Called once when the API answers 401, so the app can send the user to sign in. */
  onUnauthorized?: () => void
  fetch?: typeof fetch
}

export interface ApiClient {
  get<T>(path: string, query?: Query): Promise<T>
}

export function buildUrl(baseUrl: string, path: string, query?: Query): string {
  const params = Object.entries(query ?? {})
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
  const url = `${baseUrl.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`
  return params.length > 0 ? `${url}?${params.join('&')}` : url
}

/** Calls the Solasta API with the bearer token and unwraps the DSM envelope. Works the same on web and native. */
export function createApiClient(options: ApiClientOptions): ApiClient {
  const doFetch = options.fetch ?? ((input, init) => fetch(input, init))

  return {
    async get<T>(path: string, query?: Query): Promise<T> {
      const token = await options.getAccessToken()
      let response: Response
      try {
        response = await doFetch(buildUrl(options.baseUrl, path, query), {
          method: 'GET',
          headers: { Accept: 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        })
      } catch {
        throw new ApiError(0, 'Could not reach Solasta. Check your connection and try again.')
      }
      if (response.status === 401) options.onUnauthorized?.()
      const text = await response.text()
      return unwrapEnvelope<T>(response.status, text, response.headers.get('Api-Trace-Id'))
    },
  }
}
