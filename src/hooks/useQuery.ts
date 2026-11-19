import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchCached, peek, type QueryDef } from '../api/cache'

type Snap<T> =
  | { key: string; status: 'loading' }
  | { key: string; status: 'done'; data: T }
  | { key: string; status: 'error'; error: Error }

interface Options { /** While a new query loads, keep showing the previous query's data (e.g. paginated lists). */ keepPrevious?: boolean }

/**
 * Cached, de-duplicated, abortable data loading.
 *  - A fresh cached result is returned synchronously on the first render (no loading flash).
 *  - A stale cached result is returned immediately and refreshed in the background.
 *  - Pass `null` to disable the query until its inputs are ready.
 */
export function useQuery<T>(def: QueryDef<T> | null, { keepPrevious = false }: Options = {}) {
  const key = def?.key ?? null
  const defRef = useRef(def)
  defRef.current = def
  const last = useRef<T | undefined>(undefined)
  const [tick, setTick] = useState(0)
  const [snap, setSnap] = useState<Snap<T> | null>(null)

  useEffect(() => {
    const d = defRef.current
    if (!d || peek<T>(d.key, d.ttl)?.fresh) return
    const ac = new AbortController()
    setSnap(s => (s?.key === d.key && s.status === 'loading' ? s : { key: d.key, status: 'loading' }))
    fetchCached(d.key, d.fetch, ac.signal).then(
      data => { if (!ac.signal.aborted) setSnap({ key: d.key, status: 'done', data }) },
      (error: Error) => { if (!ac.signal.aborted && error.name !== 'AbortError') setSnap({ key: d.key, status: 'error', error }) },
    )
    return () => ac.abort()
  }, [key, tick])

  const hit = def ? peek<T>(def.key, def.ttl) : undefined
  const cur = snap && snap.key === key ? snap : undefined
  const own = hit ? hit.value : cur?.status === 'done' ? cur.data : undefined
  if (own !== undefined) last.current = own
  const data = own !== undefined ? own : keepPrevious && def ? last.current : undefined
  const loading = !!def && !hit?.fresh && !(cur && cur.status !== 'loading')
  const error = own === undefined && cur?.status === 'error' ? cur.error : undefined
  const retry = useCallback(() => setTick(t => t + 1), [])
  return { data, error, loading, retry }
}
