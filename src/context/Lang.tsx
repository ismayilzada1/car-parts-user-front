import { createContext, useContext, type ReactNode } from 'react'
import { dict } from '../data/i18n'
import type { L } from '../data/types'
interface Ctx { t: (k: string) => string; tr: (v: L) => string }
const value: Ctx = { t: k => dict.az[k] ?? k, tr: v => v.az }
const C = createContext<Ctx>(value)
export function LangProvider({ children }: { children: ReactNode }) { return <C.Provider value={value}>{children}</C.Provider> }
export const useLang = () => useContext(C)
