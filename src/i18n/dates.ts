/**
 * Dates, in both languages.
 *
 * Khmer month and weekday names are spelled out here rather than left to
 * Intl. `Intl.DateTimeFormat.supportedLocalesOf(['km-KH'])` returns an EMPTY
 * array in the browsers this site targets — there is no Khmer locale data
 * shipped — so asking for 'km-KH' does not throw and does not warn. It
 * silently falls back to the runtime default, which produced American
 * "Sat, Dec 12, 2026" on a page that was otherwise entirely in Khmer.
 *
 * A table of nineteen words is the honest fix: it renders the same on every
 * device, and it cannot quietly degrade to English the way the Intl path did.
 *
 * Numerals stay Latin. Khmer numerals (០-៩) are correct in prose, but every
 * date on this site sits beside scores, minutes and table columns that are
 * read as data and aligned in tabular-nums — switching only the dates would
 * break that alignment for no gain in comprehension.
 */
import type { Lang } from './strings'

/** Gregorian months in Khmer, January first. */
const MONTHS_KM = [
  'មករា',
  'កុម្ភៈ',
  'មីនា',
  'មេសា',
  'ឧសភា',
  'មិថុនា',
  'កក្កដា',
  'សីហា',
  'កញ្ញា',
  'តុលា',
  'វិច្ឆិកា',
  'ធ្នូ',
]

/**
 * Weekdays in Khmer, Sunday first, without the ថ្ងៃ ("day of") prefix — the
 * prefix belongs in a sentence, not in a label beside a date.
 */
const DAYS_KM = ['អាទិត្យ', 'ចន្ទ', 'អង្គារ', 'ពុធ', 'ព្រហស្បតិ៍', 'សុក្រ', 'សៅរ៍']

/** Parse a stored "YYYY-MM-DD" as local midnight, never as UTC. */
const parse = (iso: string) => new Date(`${iso}T00:00:00`)

/** "Sat, 12 Dec 2026" / "សៅរ៍ 12 ធ្នូ 2026" */
export function formatDate(iso: string, lang: Lang): string {
  const d = parse(iso)
  if (Number.isNaN(d.getTime())) return iso

  if (lang === 'km') {
    return `${DAYS_KM[d.getDay()]} ${d.getDate()} ${MONTHS_KM[d.getMonth()]} ${d.getFullYear()}`
  }
  return d.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

/** The same, without the year — for rows where the season is already known. */
export function formatDayMonth(iso: string, lang: Lang): string {
  const d = parse(iso)
  if (Number.isNaN(d.getTime())) return iso

  if (lang === 'km') {
    return `${DAYS_KM[d.getDay()]} ${d.getDate()} ${MONTHS_KM[d.getMonth()]}`
  }
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
}

/** Long form, for a "captured on" footnote. */
export function formatLong(iso: string, lang: Lang): string {
  const d = parse(iso)
  if (Number.isNaN(d.getTime())) return iso

  if (lang === 'km') {
    return `${d.getDate()} ${MONTHS_KM[d.getMonth()]} ${d.getFullYear()}`
  }
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
}
