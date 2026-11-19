import { useEffect, useRef, useState, type InputHTMLAttributes } from 'react'

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> {
  /** Committed value (e.g. from the URL). */
  value: string
  onCommit: (value: string) => void
  delay?: number
}

/**
 * Text input that keeps its own state while typing and only reports the value after the user pauses
 * (or presses Enter / leaves the field). Keeps keystrokes from re-rendering parents or hitting the API.
 */
export default function DebouncedInput({ value, onCommit, delay = 350, onBlur, onKeyDown, ...rest }: Props) {
  const [local, setLocal] = useState(value)
  const synced = useRef(value) // last value known to be committed
  const commitRef = useRef(onCommit)
  commitRef.current = onCommit

  // Follow external changes (back/forward navigation, "clear filters").
  useEffect(() => {
    if (value !== synced.current) { synced.current = value; setLocal(value) }
  }, [value])

  const flush = (v: string) => {
    if (v !== synced.current) { synced.current = v; commitRef.current(v) }
  }

  useEffect(() => {
    if (local === synced.current) return
    const id = setTimeout(() => flush(local), delay)
    return () => clearTimeout(id)
  }, [local, delay])

  return (
    <input
      {...rest}
      value={local}
      onChange={e => setLocal(e.target.value)}
      onBlur={e => { flush(local); onBlur?.(e) }}
      onKeyDown={e => { if (e.key === 'Enter') flush(local); onKeyDown?.(e) }}
    />
  )
}
