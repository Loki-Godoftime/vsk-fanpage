/**
 * Language state. The context, hooks and lookup logic live in ./context.
 */
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { KEY, LangCtx, initialLang, makeCtx } from './context'
import type { Lang } from './strings'

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initialLang)

  useEffect(() => {
    document.documentElement.dataset.lang = lang
    // Keep the real lang attribute honest: it drives font fallback, hyphenation
    // and how a screen reader pronounces the page.
    document.documentElement.lang = lang === 'km' ? 'km' : 'en'
    localStorage.setItem(KEY, lang)
  }, [lang])

  const value = useMemo(() => makeCtx(lang, setLang), [lang])

  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>
}
