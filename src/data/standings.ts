import standings from './generated/standings.json'
import { CLUB } from './squad'

/**
 * The league table, as `npm run sync:standings` writes it. Home and the Table
 * view both read this; they used to carry a private copy of these types each,
 * which drifted — Home typed `zone` as a loose `string | null`.
 */
export type Row = {
  pos: number
  /** null on the divider rows the source emits between zones. */
  zone: 'championship' | 'relegation' | null
  name: string
  /** CPL's Khmer name for the club; '' when it has none. */
  nameKm: string
  abbr: string
  slug: string
  logo: string
  played: number
  won: number
  drawn: number
  lost: number
  gf: number
  ga: number
  gd: number
  points: number
  form: string[]
}

export type Season = { id: number; name: string; label: string; rows: Row[] }

export const SEASONS = standings as Season[]

/** Newest first in the file, so the current table is index 0. */
export const CURRENT_TABLE = SEASONS[0]

/** Our club — highlighted wherever it appears in a table. */
export const HOME_SLUG = CLUB.slug
