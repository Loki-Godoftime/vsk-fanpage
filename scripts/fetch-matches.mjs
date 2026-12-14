/**
 * Pulls the match summary — the event timeline — for every played match.
 *
 * Run with: npm run sync:matches
 *
 * Reads:  src/data/generated/fixtures.json   (for the list of played match ids)
 * Writes: src/data/generated/matches.json
 *         public/players/event-*             (scorer / card avatars)
 *
 * Scope is deliberately the SUMMARY only, not the full CPL match page: the
 * timeline, the period scores, and nothing else. Lineups are a separate panel
 * on CPL carrying 42 player rows per match; they are not fetched, so the app
 * never has a half-populated lineup to render.
 *
 * Each page is fetched twice — once in English, once behind the /lang/km
 * session — because the event rows carry PLAYER names, and CPL only renders
 * those in Khmer when the session asks for Khmer. The two passes emit rows in
 * the same order for the same match, so they are zipped by index.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ORIGIN = 'https://www.cpl-cambodia.com'
const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const DATA_DIR = resolve(ROOT, 'src/data/generated')
const PHOTO_DIR = resolve(ROOT, 'public/players')
const OUT = resolve(DATA_DIR, 'matches.json')

const KHMER = /[ក-៿]/

const strip = (s = '') =>
  s
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&#039;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

/**
 * Event kind, derived from the icon rather than the label.
 *
 * The label is prose and is translated ("Goal" becomes គ្រាប់បាល់); the icon
 * filename is a stable key. `type` drives the colour and icon in the app, so
 * it must survive translation — which is exactly what the label does not do.
 */
function kindOf(icon, label) {
  const f = (icon || '').toLowerCase()
  const l = (label || '').toLowerCase()
  if (f.includes('y_c') || l.includes('yellow')) return 'yellow'
  if (f.includes('r_c') || l.includes('red')) return 'red'
  if (f.includes('sub')) return 'sub'
  if (l.includes('own')) return 'own'
  if (l.includes('penalty')) return 'penalty'
  if (f.includes('goal') || l.includes('goal')) return 'goal'
  return 'other'
}

/** Parse one match page into { periods, events }. */
function parseSummary(html) {
  // Everything above the last </style> is CPL's own stylesheet, not content.
  const body = html.slice(html.lastIndexOf('</style>'))
  const start = body.indexOf('md-timeline')
  if (start < 0) return null

  const timeline = body.slice(start, body.indexOf('md-match-info', start) + 1 || undefined)
  const flat = timeline.replace(/>\s+</g, '><')

  const periods = [...flat.matchAll(/md-period"><span>([^<]*)<strong>([^<]*)<\/strong>/g)].map(
    ([, label, score]) => ({ label: strip(label), score: strip(score) }),
  )

  const events = []
  for (const [, row] of flat.matchAll(/<div class="md-event-row">([\s\S]*?)(?=<div class="md-event-row">|<div class="md-period">|$)/g)) {
    const minute = strip(row.match(/md-minute">([^<]*)</)?.[1] ?? '')

    for (const [, sideWord, sideBlock] of row.matchAll(
      /md-event-side md-event-(home|away)">([\s\S]*?)(?=<div class="md-event-side|<div class="md-minute|$)/g,
    )) {
      for (const [, card] of sideBlock.matchAll(/md-event-card">([\s\S]*?)(?=<div class="md-event-card">|$)/g)) {
        const icon = card.match(/md-event-icon" src="([^"]*)"/)?.[1] ?? ''
        const label = strip(card.match(/md-event-label">([^<]*)</)?.[1] ?? '')
        const player = strip(card.match(/md-event-copy">[\s\S]*?<strong>([\s\S]*?)<\/strong>/)?.[1] ?? '')
        if (!player) continue

        const small = card.match(/<small>([\s\S]*?)<\/small>/)?.[1] ?? ''
        events.push({
          minute,
          side: sideWord,
          type: kindOf(icon, label),
          label,
          player,
          // For a substitution this is the player coming off.
          detail: strip(small.replace(/<span class="md-out">[\s\S]*?<\/span>/, '')),
          photo: card.match(/md-avatar" src="([^"]*)"/)?.[1] ?? '',
        })
      }
    }
  }

  return { periods, events }
}

/* ------------------------------------------------------------------ run */

if (!existsSync(resolve(DATA_DIR, 'fixtures.json'))) {
  throw new Error('fixtures.json is missing — run `npm run sync:club` first')
}

const seasons = JSON.parse(readFileSync(resolve(DATA_DIR, 'fixtures.json'), 'utf8'))
let played = seasons.flatMap((s) => s.matches.filter((m) => m.score).map((m) => m.id))

/*
 * `--limit=N` fetches only the N most recent matches — for checking a parser
 * change without waiting on every season. Seasons arrive newest-first, so the
 * recent end is the FRONT of this list, not the back.
 */
const limit = Number(process.argv.find((a) => a.startsWith('--limit='))?.split('=')[1])
if (limit > 0) played = played.slice(0, limit)

const kmCookie = await (async () => {
  try {
    const res = await fetch(`${ORIGIN}/lang/km`, { headers: { 'user-agent': UA }, redirect: 'manual' })
    return (res.headers.getSetCookie?.() ?? []).map((c) => c.split(';')[0]).join('; ')
  } catch {
    return ''
  }
})()

mkdirSync(DATA_DIR, { recursive: true })
mkdirSync(PHOTO_DIR, { recursive: true })

const photoCache = new Map()

/** Pull an avatar local, so the page serves its own art. Returns a public path. */
async function localise(url) {
  if (!url?.startsWith('http')) return ''
  if (photoCache.has(url)) return photoCache.get(url)

  const name = `event-${url.split('/').pop().replace(/\.\w+$/, '')}`
  const ext = (url.match(/\.(png|jpe?g|webp)(?:\?|$)/i)?.[1] ?? 'png').toLowerCase()
  const file = `${name}.${ext}`
  const out = `/players/${file}`

  if (!existsSync(resolve(PHOTO_DIR, file))) {
    try {
      const res = await fetch(url, { headers: { 'user-agent': UA, referer: ORIGIN } })
      if (!res.ok) throw new Error(String(res.status))
      writeFileSync(resolve(PHOTO_DIR, file), Buffer.from(await res.arrayBuffer()))
    } catch {
      photoCache.set(url, '')
      return ''
    }
  }

  photoCache.set(url, out)
  return out
}

const get = async (id, cookie) => {
  const res = await fetch(`${ORIGIN}/match/${id}`, {
    headers: cookie ? { 'user-agent': UA, cookie } : { 'user-agent': UA },
  })
  return res.ok ? parseSummary(await res.text()) : null
}

const out = {}
let withEvents = 0
let kmNames = 0

for (const [i, id] of played.entries()) {
  const en = await get(id)
  if (!en || en.events.length === 0) continue

  const km = kmCookie ? await get(id, kmCookie) : null

  for (const [j, ev] of en.events.entries()) {
    // Zip by index: both passes render the same rows in the same order.
    const other = km?.events?.[j]
    const sameRow = other && other.minute === ev.minute && other.side === ev.side
    ev.playerKm = sameRow && KHMER.test(other.player) ? other.player : null
    ev.detailKm = sameRow && other.detail && KHMER.test(other.detail) ? other.detail : null
    if (ev.playerKm) kmNames += 1
    ev.photo = await localise(ev.photo)
  }

  out[id] = en
  withEvents += 1

  if ((i + 1) % 20 === 0) {
    process.stdout.write(`  ${i + 1}/${played.length} matches…\n`)
  }
}

writeFileSync(OUT, `${JSON.stringify(out, null, 1)}\n`)
process.stdout.write(
  `\n${withEvents} of ${played.length} played matches have a summary · ${kmNames} Khmer names\n`,
)
process.stdout.write(`wrote ${OUT}\n`)
