/**
 * Pulls Visakha FC's club profile and full match archive from cpl-cambodia.com.
 *
 * Run with: npm run sync:club
 *
 * Writes:
 *   src/data/generated/club.json     — founded / location / nickname + the current squad
 *   src/data/generated/fixtures.json — every Visakha match, grouped by season
 *
 * Squad photos and club crests download to public/ so nothing is hotlinked.
 *
 * Results come from /ajax-get-results, which returns a paginated `matches`
 * array alongside its HTML — the JSON is authoritative, so the HTML is
 * ignored. Fixtures (unplayed) come from /ajax-get-fixtures in the same shape.
 * Unofficial endpoints; expect them to drift.
 */
import { writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ORIGIN = 'https://www.cpl-cambodia.com'
const CLUB_SLUG = 'visakha-fc'
/** Visakha FC's id in the site's club filter. */
const CLUB_ID = 8

const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
/** Khmer script block — used to tell a real translation from an untouched Latin name. */
const KHMER = /[\u1780-\u17ff]/

const AJAX = { 'user-agent': UA, 'x-requested-with': 'XMLHttpRequest', referer: `${ORIGIN}/results` }

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
/*
 * The app imports from src/data/generated/ — the hand-written modules in
 * src/data/ sit one level up so a sync cannot eat them. Writing to src/data/
 * here puts the files somewhere nothing reads, and the sync looks like it
 * worked.
 */
const DATA_DIR = resolve(ROOT, 'src/data/generated')
const CREST_DIR = resolve(ROOT, 'public/crests')
const PLAYER_DIR = resolve(ROOT, 'public/players')

const strip = (s = '') =>
  s
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#039;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim()

/* ------------------------------------------------------------ downloads */

async function download(url, dir, name) {
  if (!url) return ''
  const ext = (url.match(/\.(png|jpe?g|webp)(?:\?|$)/i)?.[1] ?? 'png').toLowerCase()
  const file = `${name}.${ext}`
  const dest = resolve(dir, file)
  const publicPath = `/${dir.endsWith('players') ? 'players' : 'crests'}/${file}`

  if (existsSync(dest)) return publicPath

  const res = await fetch(url, { headers: { 'user-agent': UA, referer: ORIGIN } })
  if (!res.ok) {
    process.stdout.write(`    ! ${name}: HTTP ${res.status} for ${url} — keeping remote URL\n`)
    return url
  }

  mkdirSync(dir, { recursive: true })
  writeFileSync(dest, Buffer.from(await res.arrayBuffer()))
  return publicPath
}

/* -------------------------------------------------------- player pages */

/**
 * /player/<slug> carries a facts list, career-total tiles and a per-season
 * table. Scraped per player — 31 requests, run once per sync.
 */
async function playerDetail(slug) {
  const res = await fetch(`${ORIGIN}/player/${slug}`, { headers: { 'user-agent': UA } })
  if (!res.ok) return {}
  const html = await res.text()
  // Everything before the last </style> is CSS that also mentions these class
  // names — only look at the markup after it.
  const body = html.slice(html.lastIndexOf('</style>'))

  const fact = (label) =>
    strip(body.match(new RegExp(`<dt>${label}</dt>\\s*<dd>([\\s\\S]*?)</dd>`, 'i'))?.[1] ?? '')

  // <div class="pd-card pd-tile"><strong>74</strong><span>Appearances</span></div>
  const totals = {}
  for (const [, value, label] of body.matchAll(
    /pd-tile"><strong>([^<]*)<\/strong><span>([^<]*)<\/span>/g,
  )) {
    totals[strip(label)] = Number(strip(value)) || 0
  }

  /*
   * Column sets differ by position: goalkeepers get a CS (clean sheets)
   * column, outfielders don't. Read the header row and map by name rather
   * than assuming fixed indices.
   */
  const headers = [...body.matchAll(/<th[^>]*>([^<]*)<\/th>/g)]
    .map((m) => strip(m[1]))
    .filter((h) => h && h !== 'Season' && h !== 'Club')

  const KEYS = {
    Apps: 'apps',
    CS: 'cleanSheets',
    Goals: 'goals',
    Assists: 'assists',
    Sub: 'subs',
    MVP: 'mvp',
    YC: 'yellow',
    RC: 'red',
  }

  const career = []
  for (const [, row] of body.matchAll(/<tr>\s*<td class="season">([\s\S]*?)<\/tr>/g)) {
    const season = strip(row.match(/^([\s\S]*?)<\/td>/)?.[1] ?? '')
    const nums = [...row.matchAll(/<td class="num[^"]*">([^<]*)<\/td>/g)].map(
      (m) => Number(strip(m[1])) || 0,
    )
    if (!season || !nums.length) continue

    const entry = {
      season,
      club: strip(row.match(/pd-club-cell"[\s\S]*?<span>([^<]*)<\/span>/)?.[1] ?? ''),
      apps: 0,
      cleanSheets: 0,
      goals: 0,
      assists: 0,
      subs: 0,
      mvp: 0,
      yellow: 0,
      red: 0,
    }
    headers.forEach((label, i) => {
      const key = KEYS[label]
      if (key) entry[key] = nums[i] ?? 0
    })
    career.push(entry)
  }

  return {
    detailPosition: fact('Position'),
    dateOfBirth: fact('Date of birth'),
    age: fact('Age'),
    totals: {
      appearances: totals.Appearances ?? 0,
      cleanSheets: totals['Clean sheets'] ?? 0,
      goals: totals.Goals ?? 0,
      assists: totals.Assists ?? 0,
      subs: totals.Substitutions ?? 0,
      mvp: totals.MVP ?? 0,
      yellow: totals['Yellow cards'] ?? totals.YC ?? 0,
      red: totals['Red cards'] ?? totals.RC ?? 0,
    },
    career,
    url: `${ORIGIN}/player/${slug}`,
  }
}

/* --------------------------------------------------- Wikipedia roster */

const WIKI_URL = 'https://en.wikipedia.org/wiki/Visakha_FC'
const WIKI_API =
  'https://en.wikipedia.org/w/api.php?action=parse&page=Visakha_FC&prop=wikitext&format=json&formatversion=2'

/*
 * Wikimedia rate-limits generic browser user-agents hard — the Chrome string
 * above gets a flat 429. Their policy asks for a descriptive client name.
 */
const WIKI_UA = 'VisakhaProfileDemo/1.0 (static site build script)'

/*
 * The CPL club page lists everyone the club has registered, players who have
 * since moved on included. Wikipedia's "Current squad" table is the roster of
 * record, so it decides WHO appears and WHICH position they are listed under;
 * CPL supplies every other detail.
 *
 * Shirt number is the join key. The two sources spell names differently
 * ("Donovan Ewolo" vs "EWOLO ULRICH DONOVAN", "Cheng Meng" vs "CHHENG MENG",
 * "Andres Nieto" vs "RAFAEL ANDRES NIETO RONDON"), but the numbers agree.
 */
async function wikipediaSquad() {
  const res = await fetch(WIKI_API, { headers: { 'user-agent': WIKI_UA } })
  if (!res.ok) throw new Error(`wikipedia ${res.status}`)
  const text = (await res.json())?.parse?.wikitext ?? ''

  // Stop at the first {{Fs end}} — "Out on loan" reuses the same template.
  const start = text.indexOf('=== Current squad ===')
  if (start < 0) throw new Error('could not find the Current squad section')
  const end = text.indexOf('{{Fs end}}', start)
  const section = text.slice(start, end < 0 ? undefined : end)

  // The two sources disagree on roughly a quarter of the squad — CPL has
  // Cheng Meng as a forward and Ken Chansopheak as a midfielder where the
  // roster has them at the back. Wikipedia wins.
  const GROUP = { GK: 'Goalkeepers', DF: 'Defenders', MF: 'Midfielders', FW: 'Forwards' }

  // Only the codes this roster actually uses; anything new falls through as-is
  // rather than being silently mislabelled.
  const NATION = {
    CAM: 'Cambodia', BRA: 'Brazil', CMR: 'Cameroon', NED: 'Netherlands',
    GAM: 'Gambia', BOL: 'Bolivia', COL: 'Colombia', GHA: 'Ghana',
    SUR: 'Suriname', ESP: 'Spain', SEN: 'Senegal', FRA: 'France',
  }

  const roster = new Map()
  for (const [, body] of section.matchAll(/\{\{Fs player\|([^}]*)\}\}/g)) {
    const field = (key) => body.match(new RegExp(`\\b${key}=([^|]*)`))?.[1]?.trim() ?? ''
    const number = field('no')
    if (!number) continue
    const group = GROUP[field('pos').toUpperCase()]
    roster.set(number, {
      // [[Keo Soksela]] / [[Foo Bar|Display]] -> the displayed text
      name: field('name').replace(/\[\[|\]\]/g, '').split('|').pop(),
      armband: /Vice-captain/i.test(body) ? 'Vice-captain' : /Captain/i.test(body) ? 'Captain' : '',
      group,
      // "Goalkeepers" -> "Goalkeeper"; CPL has no finer label than this either
      label: group ? group.replace(/s$/, '') : '',
      nationality: NATION[field('nat').toUpperCase()] ?? field('nat'),
    })
  }
  if (roster.size === 0) throw new Error('parsed no players out of the Current squad table')
  return roster
}

/* ----------------------------------------------------------- club page */

async function clubProfile(km) {
  const html = await fetch(`${ORIGIN}/club/${CLUB_SLUG}`, { headers: { 'user-agent': UA } }).then((r) =>
    r.text(),
  )

  // <div><dt>Founded</dt><dd>2016</dd></div>
  const fact = (label) =>
    strip(html.match(new RegExp(`<dt>${label}</dt>\\s*<dd>([\\s\\S]*?)</dd>`, 'i'))?.[1] ?? '')

  // Squad is grouped by position: <h3>Goalkeepers</h3> ... <h3>Defenders</h3> ...
  const squad = []
  const groupRe = /<h3>([^<]+)<\/h3>\s*<div class="cd-players">([\s\S]*?)<\/div>\s*<\/div>/g
  for (const [, position, block] of html.matchAll(groupRe)) {
    const cardRe =
      /<a class="cd-card cd-player"\s+href="[^"]*\/player\/([^"]+)"[\s\S]*?<img src="([^"]*)"[\s\S]*?cd-player-name">([^<]*)<[\s\S]*?cd-player-nat">([\s\S]*?)<\/small>[\s\S]*?cd-player-number">([^<]*)</g
    for (const [, slug, photo, name, nat, number] of block.matchAll(cardRe)) {
      squad.push({
        slug,
        name: strip(name),
        nameKm: km.players[slug] ?? null,
        position: strip(position),
        nationality: strip(nat),
        number: strip(number),
        photo: await download(photo, PLAYER_DIR, slug),
      })
    }
  }

  // Wikipedia decides the roster; filter BEFORE the per-player fetches so we
  // don't pay for pages we're about to throw away.
  const roster = await wikipediaSquad()
  const current = squad.filter((p) => roster.has(p.number))

  for (const p of squad) {
    if (!roster.has(p.number)) console.warn(`  dropped #${p.number} ${p.name} — not in the current squad`)
  }
  /*
   * A player on the roster with no CPL card still belongs in the squad — he is
   * in the current squad, CPL simply has no record of him (no club-page card,
   * no /player/<slug>). He goes in with the roster's own facts and zeroed
   * stats, flagged `source: 'roster'` so the UI can say so instead of
   * rendering an empty career table as though it meant nought appearances.
   */
  const ZERO = { appearances: 0, cleanSheets: 0, goals: 0, assists: 0, subs: 0, mvp: 0, yellow: 0, red: 0 }

  /*
   * Portraits for roster-only players, vendored by hand from Wikimedia
   * Commons. NOT downloaded here: the source files are landscape match photos
   * that need a square crop, and Node has no image tooling. Each was cropped
   * once with sips and committed to public/players/, e.g.
   *
   *   curl -o orig.jpg <source>
   *   sips -c 609 609 --cropOffset 0 270 orig.jpg --out c.jpg
   *   sips -z 600 600 c.jpg --out public/players/nando-welter.jpg
   *
   * `credit` is not optional decoration — these are CC BY, which obliges us to
   * name the author, link the licence and say that we changed the work.
   */
  const ROSTER_PHOTOS = {
    'nando-welter': {
      photo: '/players/nando-welter.jpg',
      credit: {
        author: 'Maria Welter',
        license: 'CC BY 4.0',
        licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
        sourceUrl:
          'https://commons.wikimedia.org/wiki/File:Nando_Welter_-_Kuching_x_Penang_2024_09.jpg',
        changes: 'cropped',
      },
    },
  }

  for (const [number, listed] of roster) {
    if (current.some((c) => c.number === number)) continue
    console.warn(`  #${number} ${listed.name} — roster only, no CPL profile`)
    current.push({
      slug: listed.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      name: listed.name.toUpperCase(),
      position: listed.group ?? 'Midfielders',
      detailPosition: listed.label,
      nationality: listed.nationality,
      number,
      photo: '',
      photoCredit: null,
      dateOfBirth: '',
      age: '',
      totals: { ...ZERO },
      career: [],
      url: WIKI_URL,
      source: 'roster',
      armband: listed.armband,
    })

    const vendored = ROSTER_PHOTOS[current[current.length - 1].slug]
    if (vendored) {
      Object.assign(current[current.length - 1], {
        photo: vendored.photo,
        photoCredit: vendored.credit,
      })
    }
  }

  // Each player gets their own page with facts, career totals and a season table.
  for (const player of current) {
    if (player.source === 'roster') continue

    // Keep both shapes identical — a key present on only some players turns
    // the generated JSON into a union TypeScript will not accept as Player[].
    player.source = 'cpl'
    player.photoCredit = null
    // playerDetail re-supplies CPL's own position, so apply the roster's after.
    Object.assign(player, await playerDetail(player.slug))

    const listed = roster.get(player.number)
    player.armband = listed.armband
    if (listed.group && listed.group !== player.position) {
      console.warn(`  #${player.number} ${player.name}: ${player.position} -> ${listed.group} (roster)`)
      player.position = listed.group
      player.detailPosition = listed.label
    }
  }

  // logo/club/<size>/<id>.png — swap only the size segment, not "club".
  const crestId = html.match(/logo\/club\/[a-z_]+\/(\d+\.png)/)?.[1]
  const crestUrl = crestId
    ? `https://cpl.sgp1.cdn.digitaloceanspaces.com/logo/club/medium/${crestId}`
    : ''

  // Positional lookup into the Khmer facts: same order, Khmer labels.
  const order = [...html.matchAll(/<dt>([\s\S]*?)<\/dt>/g)].map((m) => strip(m[1]))
  const kmFact = (label) => {
    const i = order.findIndex((l) => l.toLowerCase() === label.toLowerCase())
    const v = i >= 0 ? (km.facts[i] ?? '') : ''
    return KHMER.test(v) ? v : ''
  }

  return {
    name: 'Visakha FC',
    nameKm: km.clubName,
    slug: CLUB_SLUG,
    founded: fact('Founded'),
    location: fact('Location'),
    locationKm: kmFact('Location'),
    nickname: fact('Nickname'),
    nicknameKm: kmFact('Nickname'),
    crest: crestUrl ? await download(crestUrl, CREST_DIR, 'visakha-fc-club') : '',
    url: `${ORIGIN}/club/${CLUB_SLUG}`,
    squadSource: WIKI_URL,
    squad: current,
  }
}


/* ------------------------------------------------------------ khmer pass */

/**
 * CPL renders the whole site in Khmer behind /lang/km, keyed to the same
 * slugs. One extra page fetch gets Khmer player names and the club's own
 * Khmer name and nickname.
 *
 * Players CPL has not transliterated come back in Latin — those are skipped
 * rather than stored, so the app can fall back to the English name instead of
 * printing the same string twice.
 */
/** One /lang/km session, shared by every Khmer pass below. */
const kmCookie = await (async () => {
  try {
    const sw = await fetch(`${ORIGIN}/lang/km`, { headers: { 'user-agent': UA }, redirect: 'manual' })
    return (sw.headers.getSetCookie?.() ?? []).map((c) => c.split(';')[0]).join('; ')
  } catch {
    return ''
  }
})()

/**
 * Khmer club names for UPCOMING fixtures, keyed by match id.
 *
 * Played matches get their Khmer names free: /ajax-get-results returns club
 * objects carrying name_km in every language. /ajax-get-fixtures does NOT —
 * it returns rendered HTML plus a pagination stub, with no club objects at
 * all — so the only way to read an unplayed fixture's Khmer names is to ask
 * for the same page again in Khmer and join on the match id.
 *
 * Joining on id rather than on the English club name is deliberate: a name
 * join would be a heuristic that fails silently the first time CPL spells a
 * club differently between two endpoints.
 */
async function khmerFixtureNames(seasonId) {
  const out = new Map()
  if (!kmCookie) return out

  for (let page = 1; page <= 20; page++) {
    let body
    try {
      const res = await fetch(
        `${ORIGIN}/ajax-get-fixtures?season_id=${seasonId}&club_id=${CLUB_ID}&page=${page}`,
        { headers: { ...AJAX, referer: `${ORIGIN}/fixtures`, cookie: kmCookie } },
      )
      if (!res.ok) break
      body = await res.json()
    } catch {
      break
    }

    const html = body.html ?? ''
    for (const row of html.matchAll(/<a href="[^"]*\/match\/(\d+)"[^>]*class="match-item[\s\S]*?<\/a>/g)) {
      const teams = [...row[0].matchAll(/fx-name-full">([^<]*)</g)].map((m) => strip(m[1]))
      if (teams.length >= 2) out.set(Number(row[1]), teams)
    }

    if (page >= (body.fixtures?.last_page ?? 1)) break
  }
  return out
}

async function khmerPass() {
  const empty = { players: {}, clubName: '', facts: [] }
  const cookie = kmCookie
  if (!cookie) {
    process.stdout.write('  ! khmer: no session cookie from /lang/km — skipping\n')
    return empty
  }

  const res = await fetch(`${ORIGIN}/club/${CLUB_SLUG}`, { headers: { 'user-agent': UA, cookie } })
  if (!res.ok) {
    process.stdout.write(`  ! khmer: HTTP ${res.status} for the club page — skipping\n`)
    return empty
  }
  const html = await res.text()

  const players = {}
  const cardRe =
    /<a class="cd-card cd-player"\s+href="[^"]*\/player\/([^"]+)"[\s\S]*?cd-player-name">([^<]*)</g
  for (const [, slug, name] of html.matchAll(cardRe)) {
    const km = strip(name)
    if (KHMER.test(km)) players[slug] = km
  }

  /*
   * The facts list is <dt>label</dt><dd>value</dd>, and in Khmer the LABELS
   * are Khmer too — so they cannot be looked up by English name. The order is
   * identical in both languages, so they are read positionally instead.
   */
  const facts = [...html.matchAll(/<dt>[\s\S]*?<\/dt>\s*<dd>([\s\S]*?)<\/dd>/g)].map((m) =>
    strip(m[1]),
  )

  return { players, clubName: strip(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? ''), facts }
}

/* -------------------------------------------------------------- matches */

async function seasonList() {
  const page = await fetch(`${ORIGIN}/results`, { headers: { 'user-agent': UA } }).then((r) => r.text())
  const block = page.match(/id="season_filter">([\s\S]*?)<\/select>/)?.[1] ?? ''
  // Premier League only — the optgroup label scopes it.
  const cpl = block.match(/<optgroup label="Cambodian Premier League">([\s\S]*?)<\/optgroup>/)?.[1] ?? ''
  return [...cpl.matchAll(/<option value="(\d+)">([^<]+)<\/option>/g)].map(([, id, name]) => ({
    id,
    name,
    label: name.replace(/^.*?(\d{4}(?:\/\d{2})?)$/, '$1'),
  }))
}

/** /ajax-get-results returns structured rows in `matches.data`. */
async function resultPages(seasonId) {
  const out = []
  for (let page = 1; page <= 20; page++) {
    const res = await fetch(
      `${ORIGIN}/ajax-get-results?season_id=${seasonId}&club_id=${CLUB_ID}&page=${page}`,
      { headers: AJAX },
    )
    if (!res.ok) break
    const bag = (await res.json()).matches
    if (!bag?.data?.length) break
    out.push(...bag.data)
    if (page >= (bag.last_page ?? 1)) break
  }
  return out
}

/**
 * /ajax-get-fixtures returns ONLY pagination metadata in its `fixtures` key —
 * the rows live in the HTML. So unplayed matches have to be scraped.
 */
async function fixturePages(seasonId) {
  const out = []

  for (let page = 1; page <= 20; page++) {
    const res = await fetch(
      `${ORIGIN}/ajax-get-fixtures?season_id=${seasonId}&club_id=${CLUB_ID}&page=${page}`,
      { headers: { ...AJAX, referer: `${ORIGIN}/fixtures` } },
    )
    if (!res.ok) break
    const body = await res.json()
    const html = body.html ?? ''

    // Each date group carries its own data-date; rows sit inside it.
    const groups = [...html.matchAll(/data-date="([^"]+)"([\s\S]*?)(?=data-date="|$)/g)]
    if (!groups.length) break

    for (const [, date, block] of groups) {
      const week = strip(block.match(/fx-week">([^<]*)/)?.[1] ?? '')
      for (const row of block.matchAll(/<a href="[^"]*\/match\/(\d+)"[^>]*class="match-item[\s\S]*?<\/a>/g)) {
        const chunk = row[0]
        // Already played? A score pill means it belongs to results, not here.
        if (/fx-pill is-score/.test(chunk)) continue

        const teams = [...chunk.matchAll(/fx-name-full">([^<]*)<[\s\S]*?fx-name-short">([^<]*)</g)]
        const crests = [...chunk.matchAll(/fx-crest"><img src="([^"]*)"/g)].map((m) => m[1])
        if (teams.length < 2) continue

        out.push({
          _scraped: true,
          id: Number(row[1]),
          date,
          week: week.replace(/^Week\s*/i, ''),
          kickOff: strip(chunk.match(/fx-pill[^>]*>([^<]*)/)?.[1] ?? ''),
          venue: strip(chunk.match(/fx-venue">(?:<i[^>]*><\/i>)?([^<]*)/)?.[1] ?? ''),
          // nameKm is filled in later from the Khmer pass; the key exists here
          // so every side has the same shape whichever endpoint produced it.
          home: { name: strip(teams[0][1]), nameKm: '', abbr: strip(teams[0][2]), logo: crests[0] ?? '' },
          away: { name: strip(teams[1][1]), nameKm: '', abbr: strip(teams[1][2]), logo: crests[1] ?? '' },
        })
      }
    }

    if (page >= (body.fixtures?.last_page ?? 1)) break
  }

  return out
}

function shapeMatch(raw) {
  // Scraped fixtures are already in the output shape, minus the score.
  if (raw._scraped) {
    const mark = (s) => ({ ...s, isVisakha: /visakha/i.test(s.name) })
    return {
      id: raw.id,
      date: raw.date,
      kickOff: raw.kickOff,
      week: raw.week,
      venue: raw.venue,
      home: mark(raw.home),
      away: mark(raw.away),
      score: null,
      url: `${ORIGIN}/match/${raw.id}`,
    }
  }

  const side = (club) => ({
    name: club?.name ?? '',
    // The API ships name_km on every club regardless of the session language.
    nameKm: club?.club?.name_km ?? '',
    abbr: club?.shortcut_name ?? '',
    logo: club?.club?.logo_m ?? club?.club?.logo_xs ?? '',
    isVisakha: /visakha/i.test(club?.name ?? ''),
  })

  /*
   * `results` is one row per season_club_id, and the score is split by half:
   * ht = first-half goals, ft = second-half goals, aet = extra time.
   * ht + ft (+ aet) is the final score — verified against the site's own
   * rendered pills. `ft` alone is NOT full time, despite the name.
   */
  const byClub = Object.fromEntries((raw.results ?? []).map((r) => [String(r.season_club_id), r]))
  const goals = (club) => {
    const r = byClub[String(club?.id)]
    if (!r) return null
    return Number(r.ht || 0) + Number(r.ft || 0) + Number(r.aet || 0)
  }

  const home = goals(raw.home_season_club)
  const away = goals(raw.away_season_club)
  const score = home === null || away === null ? null : { home, away }

  return {
    id: raw.id,
    date: raw.date,
    kickOff: (raw.kick_off ?? '').slice(0, 5),
    week: raw.week ?? '',
    venue: raw.venue?.name ?? raw.venue?.translations?.[0]?.name ?? '',
    home: side(raw.home_season_club),
    away: side(raw.away_season_club),
    score,
    url: `${ORIGIN}/match/${raw.id}`,
  }
}

/* ------------------------------------------------------------------ run */

mkdirSync(DATA_DIR, { recursive: true })
mkdirSync(CREST_DIR, { recursive: true })
mkdirSync(PLAYER_DIR, { recursive: true })

const km = await khmerPass()
const club = await clubProfile(km)
writeFileSync(resolve(DATA_DIR, 'club.json'), `${JSON.stringify(club, null, 1)}\n`)
process.stdout.write(
  `club: founded ${club.founded}, ${club.location}, "${club.nickname}" — ${club.squad.length} players\n`,
)
process.stdout.write(
  `  khmer: ${Object.keys(km.players).length}/${club.squad.length} player names, club "${club.nameKm}"\n`,
)

const seasons = await seasonList()
const out = []

for (const season of seasons) {
  const results = await resultPages(season.id)
  const fixtures = await fixturePages(season.id)
  const kmFixtures = await khmerFixtureNames(season.id)

  const seen = new Set()
  const matches = [...results, ...fixtures]
    .filter((m) => m.id && !seen.has(m.id) && seen.add(m.id))
    .map(shapeMatch)
    // chronological; the view reverses results itself
    .sort((a, b) => a.date.localeCompare(b.date))

  /*
   * Fill in the Khmer names the fixtures endpoint could not supply. Played
   * matches already carry theirs from the results API, so this only ever
   * touches rows that came back empty.
   */
  for (const m of matches) {
    const km = kmFixtures.get(m.id)
    if (!km) continue
    if (!m.home.nameKm) m.home.nameKm = KHMER.test(km[0]) ? km[0] : ''
    if (!m.away.nameKm) m.away.nameKm = KHMER.test(km[1]) ? km[1] : ''
  }

  // Localise every crest that appears, so match rows serve local art too.
  for (const m of matches) {
    for (const s of [m.home, m.away]) {
      if (s.logo.startsWith('http')) {
        const id = s.logo.split('/').pop().replace(/\.\w+$/, '')
        s.logo = await download(s.logo, CREST_DIR, `${s.abbr.toLowerCase() || 'club'}-${id}`)
      }
    }
  }

  const played = matches.filter((m) => m.score).length
  out.push({ ...season, matches })
  process.stdout.write(`  ${season.label}: ${matches.length} matches (${played} played)\n`)
}

writeFileSync(resolve(DATA_DIR, 'fixtures.json'), `${JSON.stringify(out, null, 1)}\n`)
process.stdout.write(`\nwrote ${out.length} seasons → src/data/generated/fixtures.json\n`)
