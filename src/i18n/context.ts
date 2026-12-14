/**
 * The language context and its hooks.
 *
 * Split from LangProvider.tsx because Fast Refresh only tracks a module whose
 * exports are all components — mixing the provider and these hooks into one
 * file makes every language change a full reload instead of a hot swap.
 */
import { createContext, useContext } from 'react'
import { POSITIONS_KM, STRINGS, type Lang, type StringKey } from './strings'

export const KEY = 'vsk-lang'

export type Ctx = {
  lang: Lang
  setLang: (l: Lang) => void
  toggle: () => void
  /** Look up a string, filling {placeholders} from `vars`. */
  t: (key: StringKey, vars?: Record<string, string | number>) => string
  /**
   * Pick the Khmer form of a CPL-supplied name when there is one.
   *
   * CPL has not transliterated every foreign player, and returns those in
   * Latin. Falling back to the English name is deliberate — showing the Latin
   * name inside a Khmer sentence is correct, and is what CPL itself does.
   */
  n: (en: string, km?: string | null) => string
  /** Translate a CPL position name; unknown values pass through unchanged. */
  pos: (value: string) => string
}

export const LangCtx = createContext<Ctx | null>(null)

/** Build the context value for a language. Pure, so the provider stays thin. */
export function makeCtx(lang: Lang, setLang: (l: Lang) => void): Ctx {
  return {
    lang,
    setLang,
    toggle: () => setLang(lang === 'en' ? 'km' : 'en'),
    t: (key, vars) => {
      let out: string = STRINGS[key]?.[lang] ?? STRINGS[key]?.en ?? key
      if (vars) {
        for (const [k, v] of Object.entries(vars)) out = out.replaceAll(`{${k}}`, String(v))
      }
      return out
    },
    n: (en, km) => (lang === 'km' && km ? km : en),
    pos: (value) => (lang === 'km' ? (POSITIONS_KM[value] ?? value) : value),
  }
}

/**
 * Stored choice wins; otherwise follow the browser, defaulting to English.
 *
 * navigator.languages is ORDERED by preference, and in Cambodia a typical
 * list is ['en-US', 'en-KH', 'km-KH'] — English first, Khmer still present.
 * Asking "does km appear anywhere?" hands Khmer to a reader who asked for
 * English, so the first entry that names either language is the one that
 * decides; entries for other languages are skipped rather than counted.
 */
export function initialLang(): Lang {
  const saved = localStorage.getItem(KEY)
  if (saved === 'en' || saved === 'km') return saved

  for (const tag of navigator.languages ?? []) {
    const l = tag.toLowerCase()
    if (l.startsWith('km')) return 'km'
    if (l.startsWith('en')) return 'en'
  }
  return 'en'
}

export function useLang(): Ctx {
  const ctx = useContext(LangCtx)
  if (!ctx) throw new Error('useLang must be used inside <LangProvider>')
  return ctx
}

/** Shorthand for the common case: just the lookup function. */
export function useT() {
  return useLang().t
}
