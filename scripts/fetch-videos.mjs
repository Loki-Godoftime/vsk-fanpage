/**
 * Scrapes the Visakha FC channel's Videos tab and writes src/data/generated/videos.json.
 *
 * Run with: npm run sync:videos
 *
 * This reads YouTube's own page payload (ytInitialData) and then pages through
 * the innertube `browse` continuation endpoint — no API key or quota needed,
 * but it is unofficial and will break whenever YouTube reshapes its response.
 * If this app ever ships for real, move to the YouTube Data API v3
 * (playlistItems on the channel's uploads playlist) instead.
 */
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')

const CHANNEL = 'https://www.youtube.com/@VisakhaFCPrideofCambodia/videos?hl=en&gl=US'
const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

/*
 * The app imports from src/data/generated/ — the hand-written modules in
 * src/data/ sit one level up so a sync cannot eat them. Writing to src/data/
 * here puts the files somewhere nothing reads, and the sync looks like it
 * worked.
 */
const DATA_DIR = resolve(ROOT, 'src/data/generated')
const CREST_DIR = resolve(ROOT, 'public/crests')
const OUT = resolve(DATA_DIR, 'videos.json')
const OUT_CHANNEL = resolve(DATA_DIR, 'channel.json')

/* ------------------------------------------------------------- scraping */

function parseInitialData(html) {
  const key = 'var ytInitialData = '
  const start = html.indexOf(key)
  if (start === -1) throw new Error('ytInitialData not found — YouTube changed its page shape')
  const from = start + key.length
  return JSON.parse(html.slice(from, html.indexOf('};', from) + 1))
}

/** The selected tab's grid. Other tabs carry their own tokens; don't page those. */
function videosTabGrid(data) {
  const tabs = data?.contents?.twoColumnBrowseResultsRenderer?.tabs ?? []
  for (const t of tabs) {
    if (t.tabRenderer?.selected && t.tabRenderer.content?.richGridRenderer) {
      return t.tabRenderer.content.richGridRenderer
    }
  }
  throw new Error('could not locate the Videos tab grid')
}

/**
 * Subscriber/video counts only appear on the channel home page, not the
 * Videos tab — so this fetches it separately.
 */
async function channelInfo() {
  const home = await fetch('https://www.youtube.com/@VisakhaFCPrideofCambodia?hl=en&gl=US', {
    headers: { 'user-agent': UA, 'accept-language': 'en-US,en;q=0.9' },
  }).then((r) => r.text())

  const pick = (re) => home.match(re)?.[1]?.replace(/\\u0026/g, '&') ?? ''

  // Only the header's accessibility label carries both counts, and YouTube
  // spells them out inconsistently between responses — sometimes
  // "21.4 thousand subscribers, 913 videos", sometimes "21.4K subscribers".
  // Try both shapes, then fall back to whatever we captured last run so a
  // flaky fetch never blanks the channel bar.
  const label =
    home.match(/"accessibilityLabel":"([\d.,]+(?: \w+)? subscribers, [\d.,]+ videos)"/)?.[1] ??
    home.match(/"accessibilityLabel":"([\d.,]+(?: \w+)? subscribers)"/)?.[1] ??
    ''
  const compact = (n = '') =>
    n.replace(/ thousand$/, 'K').replace(/ million$/, 'M').replace(/ billion$/, 'B')

  const previous = existsSync(OUT_CHANNEL) ? JSON.parse(readFileSync(OUT_CHANNEL, 'utf8')) : {}
  const keep = (next, key) => next || previous[key] || ''

  // Saved locally rather than hotlinked, same as the club crests.
  const remoteAvatar = pick(/"avatar":\{"thumbnails":\[\{"url":"(https:\/\/yt3[^"]+)"/).replace(/=s\d+-/, '=s176-')
  let avatar = remoteAvatar
  if (remoteAvatar) {
    const res = await fetch(remoteAvatar, { headers: { 'user-agent': UA } })
    if (res.ok) {
      mkdirSync(CREST_DIR, { recursive: true })
      writeFileSync(resolve(CREST_DIR, 'visakha-channel.jpg'), Buffer.from(await res.arrayBuffer()))
      avatar = '/crests/visakha-channel.jpg'
    }
  }

  return {
    name: pick(/"channelMetadataRenderer":\{"title":"([^"]+)"/) || 'Visakha FC - Pride of Cambodia',
    handle: '@VisakhaFCPrideofCambodia',
    subscribers: keep(compact(label.match(/^([\d.,]+(?: \w+)?) subscribers/)?.[1]), 'subscribers'),
    // Channel-wide count; higher than the Videos tab, which excludes Shorts.
    videoCount: keep(label.match(/([\d.,]+) videos/)?.[1], 'videoCount'),
    avatar: keep(avatar, 'avatar'),
    url: 'https://www.youtube.com/@VisakhaFCPrideofCambodia',
    subscribeUrl: 'https://www.youtube.com/@VisakhaFCPrideofCambodia?sub_confirmation=1',
  }
}

function harvest(node, acc = { videos: [], token: null }) {
  if (Array.isArray(node)) {
    node.forEach((n) => harvest(n, acc))
    return acc
  }
  if (!node || typeof node !== 'object') return acc

  if (node.lockupViewModel?.contentId) {
    const lockup = node.lockupViewModel
    const meta = lockup.metadata?.lockupMetadataViewModel
    const rows = meta?.metadata?.contentMetadataViewModel?.metadataRows ?? []
    const parts = rows.flatMap((r) => (r.metadataParts ?? []).map((p) => p.text?.content).filter(Boolean))
    const duration = JSON.stringify(lockup.contentImage ?? {}).match(/"text":"(\d+:\d+(?::\d+)?)"/)
    acc.videos.push({
      id: lockup.contentId,
      title: (meta?.title?.content ?? '').trim(),
      views: parts[0] ?? '',
      published: parts[1] ?? '',
      duration: duration?.[1] ?? '',
    })
  }

  if (node.continuationItemRenderer) {
    const token = node.continuationItemRenderer.continuationEndpoint?.continuationCommand?.token
    if (token) acc.token = token
  }

  for (const k of Object.keys(node)) harvest(node[k], acc)
  return acc
}

/* ---------------------------------------------------------- normalising */

const DURATIONS = { d: 'day', w: 'week', mo: 'month', y: 'year' }

/** YouTube abbreviates recent entries ("1d ago") but spells out old ones. */
function normalisePublished(raw) {
  const short = raw.match(/^(\d+)(d|w|mo|y)\s+ago$/)
  if (!short) return raw
  const [, n, unit] = short
  const word = DURATIONS[unit]
  return `${n} ${word}${n === '1' ? '' : 's'} ago`
}

function normaliseViews(raw) {
  if (!raw) return ''
  return /views?$/i.test(raw) ? raw : `${raw} views`
}

/** Rough bucket from title keywords (Khmer + English). Not a YouTube field. */
function categorise(title) {
  const t = title.toLowerCase()
  if (title.includes('សង្ខេបការប្រកួត') || /highlight|full match|goals/.test(t)) return 'Highlights'
  if (title.includes('ចំណាប់អារម្មណ៍') || title.includes('🗣') || /interview/.test(t)) return 'Interview'
  if (title.includes('ហ្វឹកហាត់') || /training|session|warm.?up/.test(t)) return 'Training'
  if (title.includes('សូមស្វាគមន៍') || /sign|welcome|contract|transfer/.test(t)) return 'Transfer'
  return 'Club'
}

/* ------------------------------------------------------------------ run */

const html = await fetch(CHANNEL, {
  headers: { 'user-agent': UA, 'accept-language': 'en-US,en;q=0.9' },
}).then((r) => r.text())

const apiKey = html.match(/"INNERTUBE_API_KEY":"([^"]+)"/)[1]
const clientVersion = html.match(/"INNERTUBE_CLIENT_VERSION":"([^"]+)"/)[1]

const initial = parseInitialData(html)

const channel = await channelInfo()
mkdirSync(DATA_DIR, { recursive: true })
writeFileSync(OUT_CHANNEL, `${JSON.stringify(channel, null, 1)}\n`)
process.stdout.write(`channel: ${channel.name} ${channel.subscribers}\n`)

const collected = []
let { videos, token } = harvest(videosTabGrid(initial))
collected.push(...videos)
process.stdout.write(`page 0: ${videos.length}\n`)

let guard = 0
while (token && guard++ < 80) {
  const res = await fetch(`https://www.youtube.com/youtubei/v1/browse?key=${apiKey}&prettyPrint=false`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'user-agent': UA },
    body: JSON.stringify({
      context: { client: { clientName: 'WEB', clientVersion, hl: 'en', gl: 'US' } },
      continuation: token,
    }),
  }).then((r) => r.json())

  const next = harvest(res)
  if (!next.videos.length) break
  collected.push(...next.videos)
  token = next.token
  process.stdout.write(`page ${guard}: +${next.videos.length} (${collected.length})\n`)
}

const seen = new Set()
const list = collected
  .filter((v) => v.id && v.title && !seen.has(v.id) && seen.add(v.id))
  .map((v) => ({
    id: v.id,
    title: v.title,
    kind: categorise(v.title),
    duration: v.duration,
    views: normaliseViews(v.views),
    published: normalisePublished(v.published),
  }))

mkdirSync(dirname(OUT), { recursive: true })
writeFileSync(OUT, `${JSON.stringify(list, null, 1)}\n`)
process.stdout.write(`\nwrote ${list.length} videos → ${OUT}\n`)
