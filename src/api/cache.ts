/**
 * Tiny in-memory request cache.
 *  - De-duplicates identical in-flight requests (many components can ask for the same data).
 *  - Remembers results so revisiting a page is instant (stale-while-revalidate, see useQuery).
 *  - A shared request is only aborted when *every* component waiting for it has gone away.
 */
export interface QueryDef<T> {
  key: string
  /** How long (ms) a stored result counts as fresh. After that it is still shown, but refetched. */
  ttl: number
  fetch: (signal: AbortSignal) => Promise<T>
}

interface Inflight<T> { promise: Promise<T>; ac: AbortController; subs: number }

const MAX_ENTRIES = 150
const values = new Map<string, { value: unknown; at: number }>()
const inflight = new Map<string, Inflight<unknown>>()

export function peek<T>(key: string, ttl: number): { value: T; fresh: boolean } | undefined {
  const e = values.get(key)
  return e ? { value: e.value as T, fresh: Date.now() - e.at < ttl } : undefined
}

function store(key: string, value: unknown) {
  values.delete(key) // re-insert so the Map stays ordered oldest → newest
  values.set(key, { value, at: Date.now() })
  while (values.size > MAX_ENTRIES) values.delete(values.keys().next().value as string)
}

/** Puts a value into the cache directly (e.g. list items that double as detail data), so no request is needed. */
export function seed(key: string, value: unknown) { store(key, value) }

/** All cached values whose key starts with `prefix` (oldest → newest). Does not trigger any request. */
export function cachedValues<T>(prefix: string): T[] {
  const out: T[] = []
  values.forEach((e, k) => { if (k.startsWith(prefix)) out.push(e.value as T) })
  return out
}

const abortError = () => new DOMException('Aborted', 'AbortError')

export function fetchCached<T>(key: string, load: (signal: AbortSignal) => Promise<T>, signal?: AbortSignal): Promise<T> {
  let shared = inflight.get(key) as Inflight<T> | undefined
  if (!shared) {
    const ac = new AbortController()
    const created: Inflight<T> = { ac, subs: 0, promise: undefined as unknown as Promise<T> }
    created.promise = load(ac.signal)
      .then(v => { store(key, v); return v })
      .finally(() => { if (inflight.get(key) === created) inflight.delete(key) })
    created.promise.catch(() => {}) // waiters handle errors themselves; this only prevents "unhandled rejection" noise when none are left
    inflight.set(key, created as Inflight<unknown>)
    shared = created
  }
  const entry = shared
  entry.subs++

  return new Promise<T>((resolve, reject) => {
    let done = false
    function finish() { done = true; signal?.removeEventListener('abort', onAbort) }
    function onAbort() {
      if (done) return
      finish()
      if (--entry.subs === 0) {
        entry.ac.abort()
        if (inflight.get(key) === entry) inflight.delete(key)
      }
      reject(abortError())
    }
    if (signal) {
      if (signal.aborted) return onAbort()
      signal.addEventListener('abort', onAbort, { once: true })
    }
    entry.promise.then(
      v => { if (!done) { finish(); resolve(v) } },
      e => { if (!done) { finish(); reject(e) } },
    )
  })
}
