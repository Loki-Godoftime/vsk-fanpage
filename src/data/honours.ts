/*
 * Visakha FC's honours, exactly as listed on the club's Wikipedia infobox.
 * Nothing is inferred: the club has no top-flight title there, so none is
 * claimed here. The 2017 Second League win is the promotion season that put
 * Visakha into the Cambodian Premier League.
 */

export type Tier = 'league' | 'cup'

export type Honour = {
  year: number
  competition: string
  /** What winning it actually meant — kept factual, no colour commentary. */
  note: string
  tier: Tier
}

export const HONOURS: Honour[] = [
  {
    year: 2017,
    competition: 'Cambodian Second League',
    note: 'Second-tier title — promotion to the Cambodian Premier League.',
    tier: 'league',
  },
  {
    year: 2020,
    competition: 'Hun Sen Cup',
    note: 'First national cup.',
    tier: 'cup',
  },
  {
    year: 2021,
    competition: 'Hun Sen Cup',
    note: 'Retained.',
    tier: 'cup',
  },
  {
    year: 2022,
    competition: 'Hun Sen Cup',
    note: 'Third in a row.',
    tier: 'cup',
  },
]

export type Cabinet = {
  competition: string
  tier: Tier
  years: number[]
}

/** Grouped by competition, most-won first, then by most recent win. */
export const CABINET: Cabinet[] = (() => {
  const byComp = new Map<string, Cabinet>()
  for (const h of HONOURS) {
    const entry = byComp.get(h.competition) ?? { competition: h.competition, tier: h.tier, years: [] }
    entry.years.push(h.year)
    byComp.set(h.competition, entry)
  }
  return [...byComp.values()]
    .map((c) => ({ ...c, years: [...c.years].sort((a, b) => b - a) }))
    .sort((a, b) => b.years.length - a.years.length || b.years[0] - a.years[0])
})()

/** Newest first — the timeline reads top-down from the most recent trophy. */
export const TIMELINE = [...HONOURS].sort((a, b) => b.year - a.year)

export const SOURCE_URL = 'https://en.wikipedia.org/wiki/Visakha_FC'
