/**
 * Pulls real Cambodian Premier League standings from cpl-cambodia.com and
 * writes src/data/generated/standings.json — every CPL season the site exposes.
 *
 * Run with: npm run sync:standings
 *
 * The /standing page renders client-side; the data comes from an internal
 * endpoint that returns a chunk of HTML. This parses that HTML with regexes
 * because the markup is machine-generated and regular. It is unofficial and
 * will break if they restyle the table.
 */
import { writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ORIGIN = 'https://www.cpl-cambodia.com'
const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const HEADERS = {
  'user-agent': UA,
  'x-requested-with': 'XMLHttpRequest',
  referer: `${ORIGIN}/standing`,
}

/** competition_id 1 is the Premier League; the rest are L2/cups/SEA Games. */
const CPL_COMPETITION_ID = '1'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
/*
 * The app imports from src/data/generated/ — the hand-written modules in
 * src/data/ sit one level up so a sync cannot eat them. Writing to src/data/
 * here puts the files somewhere nothing reads, and the sync looks like it
 * worked.
 */
const DATA_DIR = resolve(ROOT, 'src/data/generated')
const CREST_DIR = resolve(ROOT, 'public/crests')
const OUT = resolve(DATA_DIR, 'standings.json')

const strip = (s = '') =>
  s
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&#039;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim()

/* ------------------------------------------------------------- discovery */

async function seasonList() {
  const page = await fetch(`${ORIGIN}/standing`, { headers: { 'user-agent': UA } }).then((r) => r.text())
  const raw = page.match(/var seasons\s*=\s*(\[.*?\]);/s)
  if (!raw) throw new Error('season list not found on /standing')

  const seen = new Set()
  return JSON.parse(raw[1])
    .filter((s) => String(s.competition_id) === CPL_COMPETITION_ID)
    .filter((s) => !seen.has(s.name) && seen.add(s.name))
}

/* ---------------------------------------------------------------- parsing */

function parseRow(html) {
  const cells = [...html.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) => m[1])
  if (cells.length < 10) return null

  const club = cells[1]
  const num = (i) => Number(strip(cells[i]).replace('+', '')) || 0

  return {
    pos: Number(strip(cells[0])) || 0,
    // Zone flags come off the position badge, not the row.
    zone: /is-top/.test(cells[0]) ? 'championship' : /is-down/.test(cells[0]) ? 'relegation' : null,
    // NOTE: the source also carries an `st-champion` trophy icon titled
    // "Champions", but it flags all six championship-round clubs in 2024/25
    // and 2025/26 — not the title winner. It is not trustworthy, so it is
    // deliberately not captured here.
    name: strip(club.match(/<span class="st-name-full">([\s\S]*?)<\/span>/)?.[1] ?? ''),
    abbr: strip(club.match(/<span class="st-name-short">([\s\S]*?)<\/span>/)?.[1] ?? ''),
    slug: (club.match(/href="[^"]*\/club\/([^"?]+)"/)?.[1] ?? '').trim(),
    // The table ships extra_small (very soft on retina); medium is the
    // largest tier that is publicly readable — large/ returns 403.
    logo: (club.match(/<img[^>]+src="([^"]+)"/)?.[1] ?? '').trim().replace('/extra_small/', '/medium/'),
    played: num(2),
    won: num(3),
    drawn: num(4),
    lost: num(5),
    gf: num(6),
    ga: num(7),
    gd: Number(strip(cells[8]).replace('+', '')) || 0,
    points: num(9),
    form: [...(cells[10] ?? '').matchAll(/st-form-chip is-([wdl])/g)].map((m) => m[1].toUpperCase()),
  }
}

/** Khmer script block — tells a real translation from an untouched Latin name. */
const KHMER = /[\u1780-\u17ff]/

/**
 * One session cookie from /lang/km, reused for every season's Khmer pass.
 * Resolved once; a failure degrades to English rather than aborting the sync.
 */
const kmCookie = await (async () => {
  try {
    const res = await fetch(`${ORIGIN}/lang/km`, { headers: { 'user-agent': UA }, redirect: 'manual' })
    return (res.headers.getSetCookie?.() ?? []).map((c) => c.split(';')[0]).join('; ')
  } catch {
    return ''
  }
})()

/*
 * slug -> Khmer club name.
 *
 * NOT from /ajax-get-standing: that endpoint ignores the language cookie and
 * returns English whatever the session is set to (verified both ways). The
 * club page does honour it, so each club is read once from /club/<slug> and
 * cached — clubs repeat across seasons, so this is ~15 requests, not one per
 * row per season.
 */
const kmNameCache = new Map()

async function khmerName(slug) {
  if (!kmCookie || !slug) return ''
  if (kmNameCache.has(slug)) return kmNameCache.get(slug)

  let name = ''
  try {
    const res = await fetch(`${ORIGIN}/club/${slug}`, {
      headers: { 'user-agent': UA, cookie: kmCookie },
    })
    if (res.ok) {
      const html = await res.text()
      const h1 = strip(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '')
      if (KHMER.test(h1)) name = h1
    }
  } catch {
    // a club that will not load just keeps its English name
  }
  kmNameCache.set(slug, name)
  return name
}

async function fetchSeason(season) {
  const res = await fetch(`${ORIGIN}/ajax-get-standing?competition_season_id=${season.id}`, {
    headers: HEADERS,
  })
  if (!res.ok) throw new Error(`season ${season.id}: HTTP ${res.status}`)

  const { html } = await res.json()
  const parsedRows = [...html.matchAll(/<tr class="[^"]*">([\s\S]*?)<\/tr>/g)]
    .map((m) => parseRow(m[1]))
    .filter(Boolean)

  // '' rather than null: the key must exist on every row or the generated
  // JSON becomes a union TypeScript will not accept as one row type.
  const rows = []
  for (const r of parsedRows) rows.push({ ...r, nameKm: await khmerName(r.slug) })

  return {
    id: season.id,
    name: strip(html.match(/st-card-title">([\s\S]*?)<\/span>/)?.[1] ?? season.name),
    // "Cambodian Premier League 2026/27" -> "2026/27", for the tab label.
    label: season.name.replace(/^.*?(\d{4}(?:\/\d{2})?)$/, '$1'),
    rows,
  }
}

/* ------------------------------------------------------------- crests */

/**
 * Pulls each club badge into public/crests/ so the app serves its own assets
 * instead of hotlinking the CPL CDN. Returns the public path to use.
 */
async function localiseCrest(row) {
  if (!row.logo || !row.slug) return ''

  const ext = (row.logo.match(/\.(png|jpe?g|webp|svg)(?:\?|$)/i)?.[1] ?? 'png').toLowerCase()
  // Slug alone is NOT unique: renamed clubs keep their old slug but get a new
  // badge (tiffy-army-fc covers Tiffy Army 2022, 2024/25 and Royal Cambodian
  // Armed Forces 2026/27 — three different crests). Key on the source image
  // id so each season keeps the badge it actually wore.
  const sourceId = row.logo.split('/').pop()?.replace(/\.\w+$/, '') ?? ''
  const file = `${row.slug}-${sourceId}.${ext}`
  const dest = resolve(CREST_DIR, file)
  const publicPath = `/crests/${file}`

  if (existsSync(dest)) return publicPath

  const res = await fetch(row.logo, { headers: { 'user-agent': UA, referer: ORIGIN } })
  if (!res.ok) {
    process.stdout.write(`    ! ${row.slug}: HTTP ${res.status}, keeping remote URL\n`)
    return row.logo
  }

  writeFileSync(dest, Buffer.from(await res.arrayBuffer()))
  process.stdout.write(`    + ${file}\n`)
  return publicPath
}

/* ------------------------------------------------------------------- run */

const seasons = await seasonList()
process.stdout.write(`${seasons.length} CPL seasons\n`)

mkdirSync(CREST_DIR, { recursive: true })

const out = []
for (const season of seasons) {
  const parsed = await fetchSeason(season)
  if (!parsed.rows.length) {
    process.stdout.write(`  ${parsed.label}: SKIPPED (no rows parsed)\n`)
    continue
  }
  process.stdout.write(`  ${parsed.label}: ${parsed.rows.length} clubs\n`)

  // Clubs repeat across seasons; localiseCrest skips files already on disk.
  for (const row of parsed.rows) row.logo = await localiseCrest(row)

  out.push(parsed)
}

if (!out.length) throw new Error('no seasons parsed — the table markup probably changed')

mkdirSync(DATA_DIR, { recursive: true })
writeFileSync(OUT, `${JSON.stringify(out, null, 1)}\n`)
process.stdout.write(`\nwrote ${out.length} seasons → ${OUT}\n`)
