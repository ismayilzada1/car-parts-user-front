/** Thin fetch wrapper: base URL, query strings, JSON, typed errors, abort + timeout support. */
const BASE = (import.meta.env.VITE_API_BASE_URL ?? '/api/v1').replace(/\/$/, '')
const ASSET_BASE = (import.meta.env.VITE_ASSET_BASE_URL ?? '').replace(/\/$/, '')
const TIMEOUT_MS = 15_000

export class ApiError extends Error {
  constructor(public status: number, message: string, public body?: unknown) { super(message) }
}

export type Query = Record<string, string | number | boolean | null | undefined>

function qs(query?: Query) {
  const p = new URLSearchParams()
  Object.entries(query ?? {}).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '') p.set(k, String(v)) })
  const s = p.toString()
  return s ? `?${s}` : ''
}

async function apiRequest<T>(method: 'GET' | 'POST', path: string, { query, body: payload, signal }: { query?: Query; body?: unknown; signal?: AbortSignal } = {}): Promise<T> {
  // One controller covers both the caller's abort and our own timeout, so a hung request can't spin forever.
  const ac = new AbortController()
  let timedOut = false
  const onAbort = () => ac.abort()
  if (signal?.aborted) ac.abort()
  else signal?.addEventListener('abort', onAbort, { once: true })
  const timer = setTimeout(() => { timedOut = true; ac.abort() }, TIMEOUT_MS)

  const fail = (e: unknown): never => {
    if (timedOut) throw new ApiError(0, 'Timeout')
    if ((e as Error).name === 'AbortError') throw e
    throw new ApiError(0, 'Network error')
  }

  try {
    let res: Response
    let text: string
    try {
      const headers: Record<string, string> = { Accept: 'application/json' }
      if (payload !== undefined) headers['Content-Type'] = 'application/json'
      res = await fetch(`${BASE}${path}${qs(query)}`, {
        method,
        headers,
        body: payload !== undefined ? JSON.stringify(payload) : undefined,
        signal: ac.signal,
      })
      text = res.status === 204 ? '' : await res.text()
    } catch (e) { return fail(e) }

    let body: unknown
    try { body = text ? JSON.parse(text) : undefined } catch { body = undefined }
    if (!res.ok) {
      const b = body as { message?: string; error?: string } | undefined
      throw new ApiError(res.status, b?.message ?? b?.error ?? res.statusText, body)
    }
    return body as T
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', onAbort)
  }
}

export const apiGet = <T>(path: string, query?: Query, signal?: AbortSignal): Promise<T> =>
  apiRequest<T>('GET', path, { query, signal })

export const apiPost = <T>(path: string, body?: unknown, signal?: AbortSignal): Promise<T> =>
  apiRequest<T>('POST', path, { body, signal })

/** Resolves an image path from the API to a usable URL. */
export function assetUrl(path?: string | null): string | null {
  if (!path) return null
  return /^(https?:)?\/\//.test(path) || path.startsWith('data:') ? path : `${ASSET_BASE}${path.startsWith('/') ? '' : '/'}${path}`
}
