import { CURRENT_SEASON } from './form'
import club from './generated/club.json'

/**
 * The squad domain model.
 *
 * These types describe `club.json`, which `npm run sync:club` writes. They
 * live here rather than inside a component because three views and the detail
 * overlay all need them — a view importing its data shape out of a sibling
 * component is backwards, and it was how `isKeeper` ended up written twice.
 */
export type CareerRow = {
  season: string
  club: string
  apps: number
  cleanSheets: number
  goals: number
  assists: number
  subs: number
  mvp: number
  yellow: number
  red: number
}

export type Player = {
  slug: string
  name: string
  /** CPL's Khmer name; null for players it has not transliterated. */
  nameKm: string | null
  position: string
  detailPosition: string
  nationality: string
  number: string
  /** 'Captain' / 'Vice-captain' from the Wikipedia roster, '' for everyone else. */
  armband: string
  photo: string
  dateOfBirth: string
  age: string
  totals: {
    appearances: number
    cleanSheets: number
    goals: number
    assists: number
    subs: number
    mvp: number
    yellow: number
    red: number
  }
  career: CareerRow[]
  url: string
  /** 'cpl' has a scraped profile; 'roster' is squad-listed with no CPL record. */
  source: string
  /** Set when the portrait came from Commons under a licence that obliges credit. */
  photoCredit: {
    author: string
    license: string
    licenseUrl: string
    sourceUrl: string
    changes: string
  } | null
}

export const CLUB = club
export const SQUAD = club.squad as Player[]

/** Position groups in football order, whatever order the source listed them. */
export const GROUP_ORDER = ['Goalkeepers', 'Defenders', 'Midfielders', 'Forwards']

export const GROUP_SHORT: Record<string, string> = {
  Goalkeepers: 'GK',
  Defenders: 'DEF',
  Midfielders: 'MID',
  Forwards: 'FWD',
}

/** Keepers are scored on clean sheets, everyone else on goals. */
export const isKeeper = (p: Player) => /keeper/i.test(p.detailPosition || p.position)

/** Squad ordered the way a teamsheet is: keepers first, then by shirt number. */
export const ORDERED_SQUAD = [...SQUAD].sort((a, b) => {
  const g = GROUP_ORDER.indexOf(a.position) - GROUP_ORDER.indexOf(b.position)
  if (g !== 0) return g
  return (Number(a.number) || 99) - (Number(b.number) || 99)
})

/*
 * A season is a year, not a competition. CPL gives one career row per
 * competition, so a player in the league, the Super Cup and the League Cup in
 * the same year has three rows for one season — counting rows made Keo Soksela
 * a 7-season veteran of 5. Count distinct starting years instead: "2026/27"
 * and "Krud Cambodian Super Cup 2026" both fold to 2026.
 */
export function seasonCount(career: CareerRow[]): number {
  const years = new Set<string>()
  for (const row of career) {
    const year = /(\d{4})(?:\/\d{2})?\s*$/.exec(row.season)
    // An unparseable label is its own season rather than being dropped.
    years.add(year ? year[1] : row.season)
  }
  return years.size
}

/*
 * A player's row for the season the site is showing.
 *
 * CPL files one career row per competition, so this matches the league row by
 * its exact label and deliberately ignores cup rows — "this season" on the
 * site means the league campaign, the same campaign the table and fixtures
 * describe. `undefined` means he has not featured in it.
 */
export function currentSeasonRow(p: Player): CareerRow | undefined {
  return p.career.find((r) => r.season === CURRENT_SEASON.name)
}

/** The stat a player is judged on: clean sheets for keepers, goals for the rest. */
export function headlineStat(p: Player): { value: number; label: string } {
  const row = currentSeasonRow(p)
  return isKeeper(p)
    ? { value: row?.cleanSheets ?? 0, label: 'Clean sheets' }
    : { value: row?.goals ?? 0, label: 'Goals' }
}
