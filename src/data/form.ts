import fixtures from './generated/fixtures.json'

/** `nameKm` is CPL's own Khmer name for the club; '' when it has none. */
export type Side = {
  name: string
  nameKm: string
  abbr: string
  logo: string
  isVisakha: boolean
}

export type Match = {
  id: number
  date: string
  kickOff: string
  week: string
  venue: string
  home: Side
  away: Side
  score: { home: number; away: number } | null
  url: string
}

export type Season = { id: string; name: string; label: string; matches: Match[] }

export const SEASONS = fixtures as Season[]

/*
 * The season the site is showing. `name` matches a career row's `season`
 * string exactly, which is how per-season player stats are looked up.
 * Picked by newest match rather than by array order, so a re-scrape that
 * reorders the file cannot silently point this at an old season.
 */
export const CURRENT_SEASON = SEASONS.reduce((newest, s) => {
  const last = (x: Season) => x.matches.reduce((d, m) => (m.date > d ? m.date : d), '')
  return last(s) > last(newest) ? s : newest
}, SEASONS[0])

/** The club's last `n` completed matches, newest first. */
export function recentForm(n = 5): Match[] {
  return SEASONS.flatMap((s) => s.matches)
    .filter((m) => m.score)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, n)
}

/** Outcome from Visakha's point of view, or null if the match is unplayed. */
export function outcomeOf(match: Match): 'w' | 'd' | 'l' | null {
  if (!match.score) return null
  const us = match.home.isVisakha ? match.score.home : match.score.away
  const them = match.home.isVisakha ? match.score.away : match.score.home
  return us > them ? 'w' : us < them ? 'l' : 'd'
}

/**
 * Same, for a match you already know is played — every caller here reads from
 * a list it has filtered on `score`. Throws rather than lying if that is wrong.
 */
export function outcome(match: Match): 'w' | 'd' | 'l' {
  const result = outcomeOf(match)
  if (!result) throw new Error(`outcome() called on an unplayed match: ${match.id}`)
  return result
}

/** The next unplayed match, soonest first. Null once the season is done. */
export function nextMatch(): Match | null {
  const today = new Date().toISOString().slice(0, 10)
  return (
    SEASONS.flatMap((s) => s.matches)
      .filter((m) => !m.score && m.date >= today)
      .sort((a, b) => a.date.localeCompare(b.date))[0] ?? null
  )
}

/** Whole days from today to a yyyy-mm-dd date, floored at 0. */
export function daysUntil(date: string): number {
  const ms = new Date(`${date}T00:00:00`).getTime() - new Date(new Date().toDateString()).getTime()
  return Math.max(0, Math.round(ms / 86_400_000))
}

export const opponentOf = (m: Match): Side => (m.home.isVisakha ? m.away : m.home)
