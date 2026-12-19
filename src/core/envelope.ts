/** The Solasta API's response wrapper (DSMEnvelopeDto on the server). */
export interface DsmEnvelope<T> {
  uniqueIEID?: string
  errorIEID?: string
  apiTraceId?: string | null
  message?: string
  code?: number
  validationErrors?: Record<string, string[]> | null
  payload?: T | null
}

/**
 * A failed API call, with the envelope's message and field errors and the two ids to find it in the API logs:
 * `errorId` (the envelope where the error started) and `traceId` (the request's Api-Trace-Id).
 */
export class ApiError extends Error {
  readonly status: number
  readonly validationErrors: Record<string, string[]>
  readonly traceId?: string
  readonly errorId?: string

  constructor(
    status: number,
    message: string,
    validationErrors?: Record<string, string[]> | null,
    traceId?: string | null,
    errorId?: string | null,
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.validationErrors = validationErrors ?? {}
    this.traceId = traceId || undefined
    this.errorId = errorId || undefined
  }

  /** One readable line per field error, or the message when there are none. */
  get details(): string[] {
    const fields = Object.values(this.validationErrors).flat()
    return fields.length > 0 ? fields : [this.message]
  }
}

const statusMessages: Record<number, string> = {
  401: 'Your session has expired. Sign in again.',
  403: 'Your login is not linked to a Solasta team member. Ask the office to set you up.',
  404: 'Not found.',
}

/** Reads a response body as an envelope; undefined when it is empty or not JSON. */
export function parseEnvelope<T>(text: string): DsmEnvelope<T> | undefined {
  if (!text) return undefined
  try {
    const value = JSON.parse(text) as unknown
    return value && typeof value === 'object' ? (value as DsmEnvelope<T>) : undefined
  } catch {
    return undefined
  }
}

/**
 * Turns a status and body into the payload, or throws ApiError. Server faults (5xx) get a plain message, since the
 * API labels them with a generic validation error.
 */
export function unwrapEnvelope<T>(status: number, text: string, headerTraceId?: string | null): T {
  const envelope = parseEnvelope<T>(text)
  if (status >= 200 && status < 300) return (envelope?.payload ?? undefined) as T

  const fallback = statusMessages[status] ?? `The Solasta API returned an error (${status}).`
  const message = status >= 500 || !envelope?.message ? fallback : envelope.message
  throw new ApiError(
    status,
    message,
    envelope?.validationErrors,
    envelope?.apiTraceId || headerTraceId,
    envelope?.errorIEID,
  )
}
