import { NextResponse } from 'next/server'

/**
 * Shared error contract for every API route:
 *   { "error": { "code": ApiErrorCode, "message": string } }
 * Messages are user-facing (Bahasa Indonesia) and never contain secrets or upstream details.
 */
export const API_ERROR_STATUS = {
  invalid_request: 400,
  unauthenticated: 401,
  forbidden: 403,
  internal: 500,
  upstream_failed: 502,
  not_configured: 503,
} as const

export type ApiErrorCode = keyof typeof API_ERROR_STATUS
export type ApiError = { code: ApiErrorCode; message: string }
export type ApiErrorBody = { error: ApiError }

const NO_STORE = { 'Cache-Control': 'no-store' }

export function apiError(code: ApiErrorCode, message: string) {
  return NextResponse.json<ApiErrorBody>(
    { error: { code, message } },
    { status: API_ERROR_STATUS[code], headers: NO_STORE },
  )
}

export function apiJson<T>(data: T, status = 200) {
  return NextResponse.json<T>(data, { status, headers: NO_STORE })
}
