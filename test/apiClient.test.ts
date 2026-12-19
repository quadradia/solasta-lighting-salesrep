import { describe, expect, it, vi } from 'vitest'
import { buildUrl, createApiClient } from '../src/core/apiClient'
import { ApiError } from '../src/core/envelope'
import { createHttpRepApi } from '../src/core/repApi'

function fakeFetch(status: number, body: unknown) {
  return vi.fn(async (_url: string | URL | Request, _init?: RequestInit) =>
    new Response(body === undefined ? '' : JSON.stringify(body), { status, headers: { 'Api-Trace-Id': 'T-9' } }),
  )
}

describe('buildUrl', () => {
  it('joins the base and path and leaves out empty query values', () => {
    expect(buildUrl('https://api.test/', '/api/me/leads', { search: 'a b', kind: undefined, x: '' })).toBe(
      'https://api.test/api/me/leads?search=a%20b',
    )
  })
})

describe('createApiClient', () => {
  it('sends the bearer token and unwraps the payload', async () => {
    const fetch = fakeFetch(200, { payload: [{ leadId: 1 }] })
    const api = createHttpRepApi(createApiClient({ baseUrl: 'https://api.test', getAccessToken: async () => 'tok', fetch }))

    await expect(api.getLeads('smith')).resolves.toEqual([{ leadId: 1 }])
    const [url, init] = fetch.mock.calls[0]
    expect(url).toBe('https://api.test/api/me/leads?search=smith')
    expect((init?.headers as Record<string, string>).Authorization).toBe('Bearer tok')
  })

  it('treats a missing list payload as empty', async () => {
    const api = createHttpRepApi(createApiClient({ baseUrl: 'https://api.test', getAccessToken: async () => 'tok', fetch: fakeFetch(200, {}) }))
    await expect(api.getDeals()).resolves.toEqual([])
  })

  it('reports a 401 once and throws', async () => {
    const onUnauthorized = vi.fn()
    const client = createApiClient({ baseUrl: 'https://api.test', getAccessToken: async () => null, onUnauthorized, fetch: fakeFetch(401, undefined) })
    await expect(client.get('api/me')).rejects.toMatchObject({ status: 401, traceId: 'T-9' })
    expect(onUnauthorized).toHaveBeenCalledTimes(1)
  })

  it('turns a network failure into a readable ApiError', async () => {
    const fetch = vi.fn(async () => {
      throw new TypeError('Failed to fetch')
    })
    const client = createApiClient({ baseUrl: 'https://api.test', getAccessToken: async () => 'tok', fetch })
    await expect(client.get('api/me')).rejects.toBeInstanceOf(ApiError)
    await expect(client.get('api/me')).rejects.toMatchObject({ status: 0 })
  })

  it('escapes a payout proxy in the path', async () => {
    const fetch = fakeFetch(200, { payload: { proxy: 'a/b' } })
    await createHttpRepApi(createApiClient({ baseUrl: 'https://api.test', getAccessToken: async () => 'tok', fetch })).getPayout('a/b')
    expect(fetch.mock.calls[0][0]).toBe('https://api.test/api/me/payouts/a%2Fb')
  })
})
