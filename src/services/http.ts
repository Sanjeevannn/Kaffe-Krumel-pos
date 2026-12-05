import { env } from '../config/env'
import type { ApiEnvelope } from '../types/api'
import { clearSession, readSession, writeSession } from './session'

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

let refreshInFlight: Promise<string | null> | null = null

function joinUrl(path: string) {
  const base = env.apiBaseUrl.replace(/\/$/, '')
  const suffix = path.startsWith('/') ? path : `/${path}`
  return `${base}${suffix}`
}

async function parseBody<T>(res: Response): Promise<ApiEnvelope<T>> {
  try {
    return (await res.json()) as ApiEnvelope<T>
  } catch {
    return { success: false, message: res.statusText || 'Request failed' }
  }
}

async function refreshAccessToken(): Promise<string | null> {
  const session = readSession()
  if (!session?.refreshToken) return null

  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      const res = await fetch(joinUrl('/auth/refresh'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ refreshToken: session.refreshToken }),
      })
      const body = await parseBody<{ accessToken: string }>(res)
      if (!res.ok || !body.success || !body.data?.accessToken) {
        clearSession()
        return null
      }
      writeSession({ ...session, accessToken: body.data.accessToken })
      return body.data.accessToken
    })().finally(() => {
      refreshInFlight = null
    })
  }

  return refreshInFlight
}

type RequestOptions = {
  method?: string
  body?: unknown
  params?: Record<string, string | number | undefined | null>
  auth?: boolean
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, params, auth = true } = options
  const url = new URL(joinUrl(path))
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value == null || value === '') continue
      url.searchParams.set(key, String(value))
    }
  }

  const headers: Record<string, string> = {
    Accept: 'application/json',
  }
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  const session = auth ? readSession() : null
  if (session?.accessToken) {
    headers.Authorization = `Bearer ${session.accessToken}`
  }

  const send = () =>
    fetch(url.toString(), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })

  let res = await send()
  if (res.status === 401 && auth) {
    const nextToken = await refreshAccessToken()
    if (nextToken) {
      headers.Authorization = `Bearer ${nextToken}`
      res = await send()
    }
  }

  const payload = await parseBody<T>(res)
  if (!res.ok || payload.success === false) {
    throw new ApiError(payload.message || 'Request failed', res.status)
  }
  return payload.data as T
}
