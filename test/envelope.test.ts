import { describe, expect, it } from 'vitest'
import { ApiError, unwrapEnvelope } from '../src/core/envelope'

describe('unwrapEnvelope', () => {
  it('returns the payload of a successful envelope', () => {
    expect(unwrapEnvelope<{ a: number }>(200, JSON.stringify({ payload: { a: 1 }, code: 0 }))).toEqual({ a: 1 })
  })

  it('returns undefined for an empty body', () => {
    expect(unwrapEnvelope(204, '')).toBeUndefined()
  })

  it('throws the envelope message, field errors and ids on a 400', () => {
    const body = JSON.stringify({
      message: 'Fix the fields.',
      errorIEID: 'E-1',
      apiTraceId: 'T-1',
      validationErrors: { search: ['Too long.'] },
    })
    try {
      unwrapEnvelope(400, body)
      expect.unreachable()
    } catch (error) {
      const apiError = error as ApiError
      expect(apiError).toBeInstanceOf(ApiError)
      expect(apiError.status).toBe(400)
      expect(apiError.message).toBe('Fix the fields.')
      expect(apiError.details).toEqual(['Too long.'])
      expect(apiError.errorId).toBe('E-1')
      expect(apiError.traceId).toBe('T-1')
    }
  })

  it('uses a plain message for server faults and the header trace id when the body has none', () => {
    const body = JSON.stringify({ message: 'API-APPVLD-02000 General application validation error' })
    expect(() => unwrapEnvelope(500, body, 'H-1')).toThrowError(/returned an error \(500\)/)
    try {
      unwrapEnvelope(500, body, 'H-1')
    } catch (error) {
      expect((error as ApiError).traceId).toBe('H-1')
    }
  })

  it('explains a 403 as a login with no team member', () => {
    expect(() => unwrapEnvelope(403, '')).toThrowError(/not linked to a Solasta team member/)
  })
})
