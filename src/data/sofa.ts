import raw from './generated/sofascore.json'

export type SofaMatch = {
  date: string
  opponent: string
  /** 'H' or 'A' — Visakha's venue, not the player's. */
  venue: string
  score: string
  result: string
  rating: number
  minutes: number
}

export type SofaForm = { url: string; last5: SofaMatch[] }

const PLAYERS = raw.players as Record<string, SofaForm>

/*
 * Only players with at least one RATED appearance are in the file. An unrated
 * cameo and a match on the bench look identical in Sofascore's table, so both
 * are dropped rather than shown as a blank or a zero.
 */
export function sofaForm(slug: string): SofaForm | null {
  return PLAYERS[slug] ?? null
}

export const SOFA_CAPTURED = raw.captured as string

/** Sofascore's scale runs 0-10; 6.7 is a par league performance. */
export function ratingTone(r: number): string {
  if (r >= 7.5) return 'good'
  if (r >= 6.5) return 'mid'
  return 'bad'
}
