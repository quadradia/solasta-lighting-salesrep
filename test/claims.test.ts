import { describe, expect, it } from 'vitest'
import { decodeJwtPayload, isExpiring, userFromClaims } from '../src/auth/claims'

function jwt(payload: object) {
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url')
  return `${encode({ alg: 'none' })}.${encode(payload)}.sig`
}

describe('claims', () => {
  it('decodes a JWT payload, including non-ASCII names', () => {
    expect(decodeJwtPayload(jwt({ sub: 'u1', name: 'José Peña' }))).toEqual({ sub: 'u1', name: 'José Peña' })
    expect(decodeJwtPayload('garbage')).toEqual({})
    expect(decodeJwtPayload(undefined)).toEqual({})
  })

  it('builds the user from the claims', () => {
    expect(userFromClaims({ sub: 'u1', given_name: 'Ana', family_name: 'Ruiz', email: 'a@x.test', tenant_id: 'SOLA:1' })).toEqual({
      sub: 'u1', name: 'Ana Ruiz', email: 'a@x.test', tenantId: 'SOLA:1',
    })
    expect(userFromClaims({ name: 'No sub' })).toBeNull()
  })

  it('treats a token within a minute of expiry as expiring', () => {
    const now = Date.UTC(2026, 11, 19, 12, 0, 0)
    expect(isExpiring(now / 1000 + 30, now)).toBe(true)
    expect(isExpiring(now / 1000 + 600, now)).toBe(false)
    expect(isExpiring(undefined, now)).toBe(true)
  })
})
