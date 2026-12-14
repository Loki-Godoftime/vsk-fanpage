# Player Profile — layout reference

Read from the reference mockup (tablet landscape, dark theme). This is the target
layout for the profile screen.

## Canvas

- Landscape tablet, ~4:3 device, content area roughly **1180 × 820**.
- Near-black base (`#0B0A10`-ish) with a soft indigo bloom behind the hero.

### Primary gradient

Sampled from the supplied brand ramp (`១__ ពិន្ទុរ.svg`): a linear horizontal
sweep from `#000000` to `#3533CC`, measured at 25/50/75% as `#0D0D33`,
`#1A1966`, `#28269A`.

Tokens in `index.css`:

| Token | Value | Use |
|---|---|---|
| `--grad-primary` | `linear-gradient(100deg, #0D0D33, #3533CC)` | Subscribe, Play, avatar, active states |
| `--accent` | `#3533CC` | fills and surfaces |
| `--accent-bright` | `#6462EC` | **text and icons** — `#3533CC` is too dark to read on the near-black base |
| `--accent-mid` / `--accent-deep` | `#1A1966` / `#0D0D33` | ramp stops for tints |

The gradient uses the darker half of the ramp (`#0D0D33`, not pure black) as
its start so buttons don't read as a hole in the page.
- Hero background is a dark stadium plate with bokeh/particle speckles — it is a
  photographic layer, not a gradient. Everything else floats on top of it.

## Structural grid

Three vertical zones, left to right:

| Zone | Width | Contents |
|---|---|---|
| Rail | ~56px fixed | Brand mark, icon nav, avatar pinned bottom |
| Stage | fluid (~62%) | Topbar, hero cutout, name block, stat cluster |
| Form panel | ~300px | Floating "Recent form" card |

The form panel is **not** in normal flow — it's a glass card with a slight 3D
tilt that overhangs the right edge of the stage. In the mockup it bleeds past the
device bezel; in the build, clamp it inside the viewport and keep only the tilt.

## 1. Left rail

- Circular star brand mark at top, ~32px.
- 6 ghost icon buttons, ~44px rhythm, stroke-only, low opacity until hover/active.
- User avatar (circular, bordered) anchored to the bottom.
- No labels, no text — tooltips only.

## 2. Topbar

- Left: circular back button (chevron) + `All Players` in semibold ~20px.
- Right: `Next Player` as a small label followed by a circular chevron button.
- Transparent background, sits directly over the hero.

## 3. Hero

- Player cutout (PNG with alpha), bottom-aligned, right of center, roughly
  55–60% of stage height. It overlaps the name block — name sits *behind* the
  shoulder, cutout in front. That depth cue is the whole trick of the screen.
- Behind it: faint goal-net lines and light speckle.

## 4. Identity block (upper left of stage)

1. **Eyebrow** — `Number 10 · Forward · Argentina`, ~12px, muted, middot separated.
2. **Display name** — two lines, ~72–80px, tight leading (~0.92), weight 600–700.
   Club crest badge sits inline on the baseline of the *first* line, trailing the
   last word, in a circular dark chip.
3. **Chip row** — 3 outlined pills: club, foot, height. ~12px text, 1px border at
   low alpha, fully rounded.

## 5. Stat cluster (lower left)

Two rows, left-aligned, sitting on the hero:

- **Form pill** — rounded capsule, light lavender border, holds the club crest,
  an opponent crest, and a small inline sparkline with an end dot.
- **Primary stat card** — same lavender border + faint glow, the emphasis element:
  `86%` at ~44px over a two-line caption (`Pass accuracy / this season`).
- **Secondary tiles** — 3 flat dark cards, no border, number ~22px above a ~11px
  muted label: Goals, Assists, Minutes.

Hierarchy: one bordered/glowing card, everything else flat. Do not give the
secondary tiles borders — the contrast is what makes 86% read as the headline.

## 6. Recent form panel

- Header row: `MLS · Recent form` left, bar-chart icon right.
- 5 match rows, each its own rounded sub-card with its own background, stacked
  with ~8px gaps (not divider lines).
- Row anatomy, left to right:
  - home crest (circular, ~28px) above a 3-letter abbreviation
  - **rating badge** centered above the score — small pill, `8.4 ★`, star colored
    by band (green = good, amber = mid)
  - score `3 : 1` at ~22px with spaced colon
  - away crest + abbreviation
- The whole panel has backdrop blur and a 1px top-light border.

## Component inventory

`IconRail` · `RailButton` · `TopBar` · `CircleButton` · `PlayerHero` ·
`MetaEyebrow` · `DisplayName` (with inline `CrestBadge`) · `AttributeChip` ·
`FormPill` (+ `Sparkline`) · `PrimaryStatCard` · `StatTile` ·
`FormPanel` · `MatchRow` · `RatingBadge` · `TeamCrest`

## Navigation

A sticky **top bar**, not a rail: brand lockup left, pill nav, then the club
chip and the theme switch. Under 860px the chip and tagline drop; under 680px
the pill labels drop and the strip scrolls horizontally.

**Filters stay on their own page**, not in the nav. Each view owns its state
and renders its own segmented control:

| Tab | Where its tabs sit |
|---|---|
| Content | above the feature, beside the search field |
| Table | in the topbar — five CPL seasons |
| Fixtures & Results | in the topbar — Upcoming / Results + season |
| Squad | in the topbar — All / GK / DEF / MID / FWD |

**Brand assets** live in `public/brand/`. The tagline sits *under* the mark,
both centred on the same axis.

`vsk-monogram.png` is 2000×2000 but the mark occupies only **1319×627** of it,
centred — about two thirds dead canvas. Scaling the `<img>` up to compensate
made the painted box bigger than the layout box, so it clipped out of the bar
and overlapped the tagline. Instead the wrapper is the mark's true size and
the image is blown up *inside* it:

    img width   = --mark-w / (1319 / 2000)
    mark height = --mark-w / (1319 / 627)

The content centre sits 1.4% right and 1.25% below the image centre, so the
`translate` carries a matching correction. Everything derives from
`--mark-w`, so a breakpoint changes one number (92px → 72px on phones).

Being white artwork it is **inverted under `[data-theme='light']`**, or it
vanishes.

## Theming

Dark and light, toggled in the top bar. `useTheme` follows
`prefers-color-scheme` until the user picks a side, then `localStorage` wins
and the OS is ignored.

Every colour in `App.css` resolves through a token — `grep` for `rgba(` there
returns nothing. Two tokens carry the weight:

| Token | Dark | Light | Used for |
|---|---|---|---|
| `--ink-rgb` | `255 255 255` | `23 19 38` | text, hairlines, raised fills |
| `--plate-rgb` | `10 8 14` | `255 255 255` | the glass plate behind pills and cards |

They are **inverses**, consumed as `rgb(var(--ink-rgb) / 0.09)`. Flipping the
pair re-themes the app; nothing else in `App.css` changes.

Four traps that pattern does not cover, handled at the bottom of `App.css`:

- **Scrims must darken in both themes.** `.thumb__scrim` sits over a photo and
  `.pstage__scrim` behind an overlay — flipped to white they stop working.
  They use `--scrim-rgb`, which stays dark.
- **Plate-filled chips lose definition on white.** `.stat-tile`,
  `.pcard__stats span`, `.result-row`, `.honour` and `.match-row` rely on the
  plate being *darker* than the page; in light mode they get a hairline.
- **The portrait vignette only makes sense on black.** The radial mask hides
  the photo's light-grey studio backdrop; on a light page that backdrop already
  matches, so the mask just carves the head out. Light mode uses a bottom fade
  and rounded corners instead.
- **Status hues do not survive the flip.** `#4ade80` / `#fbbf24` / `#f87171`
  and `#6462ec` sit near 1.8:1 on white. Light mode swaps in the same hues at
  readable lightness. Both themes were measured: `--muted` ≥ 7:1, `--faint`
  ≥ 4.5:1.

## App structure (built)

Six tabs, left to right:

1. **Home** — the club front page (below)
2. **Content** — one feature card + a grid of clips
3. **Table** — full CPL standings, Visakha row tinted, zone legend
4. **Fixtures & Results** — next-match hero, Upcoming/Results switch, list
5. **Squad** — squad grid; the layout above is the player detail
6. **Achievements** — trophy cabinet, cards per competition, timeline

## Home

One screen that answers "how are we doing?" without a click. Every card is a
door into the tab that owns the detail, so `Home` takes a `go(tab)` prop —
that's the only reason `App.tsx` passes anything down.

- **Hero** — crest, name, nickname/founded/location, last-5 form dots, and a
  league-rank card (position, played, points, GD) that opens the Table.
- **Next match** — spans two columns: both crests, date/kick-off, a **live
  countdown** (days / hrs / min / sec), venue and home/away. Hidden entirely
  once the season has no unplayed match.

  Kick-off is a local wall-clock time with no zone (`2026-12-12`, `18:00`), so
  `new Date()` reads it in the *viewer's* zone — right for the Cambodian
  audience, but a fan abroad only counts to the same instant if their device
  is on ICT. The interval clears itself at kick-off rather than ticking on
  behind a static label, and the figures are `tabular-nums` so the seconds
  don't jitter the column width every tick.
- **League position** — Visakha plus the club above and below, nothing else.
- **Recent results**, **Squad spotlight** (top scorer / most apps / captain,
  all derived, none hard-coded), **Latest from the channel**, **Honours**.

View switching is plain `useState` in `App.tsx` — no router yet. Swap in
`react-router` when URLs need to be shareable.

**Content is real data.** `npm run sync:videos` scrapes the club's
YouTube channel (`@VisakhaFCPrideofCambodia`) and writes `src/data/videos.json`
(783 uploads on the Videos tab) plus `src/data/channel.json`. Playback is an
inline `youtube-nocookie` embed — clicking any card loads it into the player at
the top rather than leaving the app. A channel bar above the filters carries the
avatar, subscriber count and a Subscribe link (`?sub_confirmation=1`), which
opens YouTube so the user confirms the subscription themselves.

The scraper reads YouTube's own page payload and pages the innertube `browse`
endpoint — no key or quota, but unofficial and liable to break. Move to the
YouTube Data API v3 before this ships.

**Table is real data too.** `npm run sync:standings` pulls every CPL season from
cpl-cambodia.com into `src/data/standings.json` — 2026/27, 2025/26, 2024/25,
2023/24 and 2022, with real club crests served from their CDN. The season
switcher sits in the topbar. The `/standing` page renders client-side; the data
comes from `/ajax-get-standing?competition_season_id=<id>`, and the season ids
are in a `var seasons = [...]` literal on the page.

Three things about that source:

- Crest URLs ship as `extra_small` (soft on retina). The script rewrites them
  to `medium` — the largest tier that isn't 403.
- The table carries a trophy icon titled "Champions" that flags **six** clubs
  in 2024/25 and 2025/26, so it marks the championship round, not the winner.
  Deliberately not rendered.
- **Club slugs are not unique across seasons.** `tiffy-army-fc` covers Tiffy
  Army in 2022 and 2024/25 *and* Royal Cambodian Armed Forces in 2026/27 —
  three different badges. Crest filenames are keyed on the source image id
  (`<slug>-<id>.png`) so each season keeps the badge it actually wore. Keying
  on slug alone silently showed the current crest on historical rows.

Nothing is hotlinked: crests download to `public/crests/`, and the YouTube
channel avatar lands there too. Video thumbnails still come from `i.ytimg.com`
— 783 of them is too many to vendor.

**Fixtures and the squad are real too.** `npm run sync:club` writes
`src/data/fixtures.json` (every Visakha match across all five seasons) and
`src/data/club.json` (founded / location / nickname + 31 players with career
records). Crests and player photos download to `public/`.

**The roster and positions follow Wikipedia, the stats follow CPL.** The CPL club page
lists everyone the club has registered, players who have since left included —
it had 31 where the current squad is 29. `npm run sync:club` now reads
Wikipedia's "Current squad" table and keeps only those shirt numbers, so
`#24 Sean Oudom` and `#29 Higino da Silva Eduardo` are dropped. Captain and
vice-captain markers come from the same table.

**The two sources disagree on position for 8 of the 29** — CPL has Cheng Meng
as a forward and Ken Chansopheak as a midfielder where the roster has them at
the back. The roster wins, so `position` and `detailPosition` are both
overwritten *after* `playerDetail()` runs (it re-supplies CPL's own). The
script prints every reassignment. Final split: GK 4, DF 9, MF 9, FW 7.

Two things about that join:

- **Shirt number is the only usable key.** The sources spell names differently
  ("Donovan Ewolo" vs "EWOLO ULRICH DONOVAN", "Cheng Meng" vs "CHHENG MENG",
  "Andrés Nieto" vs "RAFAEL ANDRES NIETO RONDON"). The numbers agree.
- **Wikimedia 429s a browser user-agent.** The script's Chrome string gets a
  flat rejection; their policy wants a descriptive client name, so the
  Wikipedia call uses its own `WIKI_UA`.
- **A roster player with no CPL card still belongs in the squad.**
  `#8 Nando Welter` has no club-page card and no `/player/<slug>` (checked —
  404 on every plausible slug). He goes in from the roster's own facts (name,
  number, position, nationality via a code→country map) with zeroed stats and
  `source: 'roster'`.

  That flag matters: zeroed tiles would read as *"0 goals, 0 appearances"* —
  a claim, not an absence. So the card shows "No CPL record" instead of two
  zeros, the detail replaces the stat cluster and career table with a sentence
  saying CPL publishes no profile, and the source note points at Wikipedia
  rather than cpl-cambodia.com. With no photo he gets an initials disc; its
  text stays white in both themes because the brand gradient is dark in both.

Source quirks worth remembering:

- **Scores are split by half.** A match's `results` rows carry `ht`, `ft` and
  `aet` — and `ft` is *second-half goals*, not full time. The final score is
  `ht + ft + aet`. Verified against the site's own rendered pills.
- **`/ajax-get-fixtures` returns no data array.** Its `fixtures` key holds only
  pagination metadata; unplayed matches exist solely in the HTML, so they get
  scraped. `/ajax-get-results` *does* return structured rows.
- **Career tables vary by position.** Goalkeepers get a CS column, outfielders
  don't — parse by reading the header row, not by fixed index. Assuming eight
  columns silently dropped 27 of 31 players.
- Venue really does read "Visakha Stadium" for some away fixtures; that's the
  source's data (groundshares), not a parse bug.

**Nothing is mocked any more.** `src/data/mock.ts` is gone: the invented
featured player (Sokha Chanthou, 86% pass accuracy), the mock fixture list and
the placeholder honours board are all replaced by real data, and `TabId` now
lives in `components/tabs.ts`. `Crest.tsx` went with it — real badge artwork
made the tinted initial badges redundant.

## Achievements

`src/data/honours.ts` holds the club's four real honours, taken from the
Wikipedia infobox and nothing else:

| Year | Competition |
|---|---|
| 2017 | Cambodian Second League (promotion to the CPL) |
| 2020 | Hun Sen Cup |
| 2021 | Hun Sen Cup |
| 2022 | Hun Sen Cup |

The view reads top-down: a trophy-cabinet hero (crest with a count badge, four
derived stats), a card per competition with its win count and year chips, then
a year-by-year timeline whose rail is drawn by the items themselves so it stops
cleanly at the first and last trophy. Cup gold `#f5c451`, league
`--accent-bright`, set on the card so badge, rule and glow all inherit it.

**No CPL title is claimed** — the club has not won one, and the source's blank
rows are blanks, not omissions. `CABINET` and `TIMELINE` are derived from
`HONOURS`, so adding a trophy to that one array updates every section.

## Club & Players

The tab has **no sub-tabs**. The squad grid *is* the page; the featured layout
described above is now the player detail, not a separate tab.

**Front page** (`PlayerProfile.tsx`): a club hero (crest, nickname, founded,
location, squad size, average age, aggregate career apps and goals — all
derived from the real squad, nothing invented), a position segmented control
(All / GK / DEF / MID / FWD with counts), a free-text search over name,
position and shirt number, and a card grid. Players are ordered the way a
teamsheet is — keepers first, then by shirt number. The second stat on each
card is clean sheets for keepers and goals for everyone else.

**Motion.** `.aura` is a decorative layer shared by the grid and the detail
stage: two drifting blooms, a goal-net lattice translating exactly one cell per
cycle, and fourteen rising motes. Cards stagger in at `26ms × index` and carry
a hover lift plus a diagonal shine sweep. All of it is CSS — no canvas, no
per-frame JS — and all of it is disabled under `prefers-reduced-motion`, since
none of it carries meaning.

Two traps in that CSS:

- `.squad-view > *:not(.aura)` lifts content above the aura, but it also
  out-specifies `.pstage { position: fixed }` — the overlay has to be excluded
  by name or it renders inline at the bottom of the scroll.
- `.view` is a column flex container, so its children shrink by default. The
  club hero needs `flex: 0 0 auto` or it collapses to a sliver.

## Player detail

Clicking a card opens `PlayerDetail.tsx` — the reference "featured" layout as a
full-bleed overlay: eyebrow, stacked display name with the crest inline on the
last line, chip row, form pill with a sparkline of appearances per season,
headline stat card, secondary tiles, card chips, the tilted recent-form panel,
and the season-by-season career table beneath. Escape or the scrim closes it;
← / → and the topbar buttons walk the whole squad (not the filtered slice).

The headline stat follows the position: clean sheets for keepers, goals for
everyone else. The CS column in the career table likewise only appears for
goalkeepers.

**The portraits are not cutouts.** CPL ships square headshots on an opaque
light-grey backdrop, so dropping one in reads as a pasted rectangle. It takes a
tight `aspect-ratio: 0.72` crop, `brightness(0.88)`, and an intersected
radial + linear mask to make it sit in the scene.

**Sofascore ratings are not available.** `sofascore.com` and its API both
return 403 to server-side requests (Cloudflare bot protection), with or without
full browser headers. The CPL site has no per-match player rating, so the
Recent form panel shows the real W/D/L result instead of an invented number. Club names there are real CPL
sides; every number, date, result and the featured player (Sokha Chanthou) are
invented so nothing reads as a real person's record.

The hero cutout is a CSS placeholder (`.hero-figure__silhouette`) labelled
"player cutout" — drop a transparent PNG in there when the photography lands.
Crests are tinted initial badges in `Crest.tsx`; it takes a `teamId`, so real
badge artwork can go in without touching any call site.

## Open questions

- Is this a one-off demo screen or does `All Players` / `Next Player` need real
  navigation between profiles?
- Where does the data come from — static fixture, or a Cambodian Premier League
  feed? (The earlier `CPL Table` name suggests a league table lives alongside this.)
- Crest assets: real club badges or placeholders?

## Per-player form (Sofascore)

The player's Sofascore match rating sits **inside the result pill** on the
`CPL · Recent form` panel — `W 7.0`, `L 6.8`. There is no separate ratings
table: one list of five matches is enough, and the club result and his rating
belong on the same row.

The pill keeps the result's colour rather than giving the rating its own:
the result is the louder fact, and two colour scales in one 50px pill read as
noise. A hairline separates the two halves.

**This data does not come from `npm run sync:club`, and cannot.** Sofascore
refuses server-side requests, so `src/data/sofascore.json` was harvested by
hand from each player's public profile page on 2026-12-09 and committed. It is
a snapshot: it will drift from reality and has to be re-gathered by hand. The
file says so in its own `_comment`, and the UI prints the capture date under
the table so a stale reading is visible rather than silent.

Three things were decided deliberately:

- **No rating published shows `N/A`, never `0.0`.** A zero is a grade; `N/A` is
  the absence of one. Sofascore itself prints `N/A` both for a match on the
  bench and for a cameo too short to grade, and the two are indistinguishable
  in its table — so the app claims neither, and the note under the panel says
  what `N/A` covers. Nine of the thirty players have no rating on any row.
- **The club's five and the player's five are not the same five.** He may have
  sat out one. The panel always lists the club's last five results, and the
  rating is joined on by date — a missing one becomes `N/A` rather than
  shifting another match's number onto the wrong row.
- **Future-dated rows are dropped.** Sofascore carries a `14/02/27` row marked
  `FT` with a score. Whatever it is, it is not a played match on 9 Dec 2026.

### Joining the two sources

Sofascore's own squad list is not usable as a roster: it mixes seasons, carries
departed players, and holds a **duplicate stub profile** (the `27228xx` block)
for most of the squad. Players were matched to the CPL/Wikipedia squad by name
tokens, preferring the lower (established) ID.

Two names needed hand-written aliases, each checked against the player's own
page before binding — a wrong match would hang someone else's ratings on a
profile:

- `CHHENG MENG` → *Cheng Meng*. CPL doubles the `h`; Wikipedia agrees with
  Sofascore.
- `TANCLER AMBIEL LUCAS` → *Lucao*, the Brazilian nickname. Confirmed by the
  profile: 195 cm centre-back, Brazil, joined Visakha Jul 2026. Our squad has
  exactly one Brazilian defender and no #3, so there is no rival for the slot.
  Sofascore numbers him 3, CPL numbers him 4 — we keep CPL's.

And one trap worth remembering: **the lower ID is not always the right one.**
Pa Ousman Gai's established profile (`1118877`) stops in May 2026 with no
ratings at all; his current season sits on the "duplicate" `2722832`. Prefer
the lower ID, but when it comes back empty for a player who demonstrably
played, check the other.

## Squad card numbers are this season, not career

The two stats on a squad card — **Apps** and **Goals** (or **Clean sheets**
for a keeper) — are the current league season only. The card is a "how is he
going right now" read; a career total answers a different question and makes
a new signing look like a passenger.

The season is found by matching a career row's `season` string against
`CURRENT_SEASON.name` from `src/data/form.ts`. That constant picks the season
holding the newest fixture rather than trusting the file's array order, so a
re-scrape that reorders `fixtures.json` cannot quietly point the cards at an
old season.

`0 Apps` here is a real zero, not missing data: every CPL player in the squad
has a row for the current season, and CPL lists a player whether or not he has
appeared. Checked — no squad member is missing that row, so the `?? 0`
fallback never actually fires.

Because the bare labels would otherwise read as career figures, the squad bar
carries a `STATS 2026/27` chip. The club hero above it still shows **Career
apps** and **Career goals**, which are labelled as such and left alone.

## A season is a year, not a competition

CPL publishes one career row per *competition*, so a player who featured in
the league, the Super Cup and the League Cup in the same year gets three rows
for one season. Counting rows made Keo Soksela a 7-season veteran when he has
played 5.

`seasonCount()` in `PlayerDetail.tsx` counts distinct **starting years** taken
off the end of the season label, so `Cambodian Premier League 2026/27` and
`Krud Cambodian Super Cup 2026` both fold to `2026`. A label with no parseable
year counts as its own season rather than being silently dropped.

This changes the chip and the `Career · N seasons` heading only. **The table
still lists every competition row** — that breakdown is the point of the
table, and collapsing it would lose which trophies he actually played in.

## Profile headings say what the block is

Both blocks on a profile use one treatment: a sentence-case `h3` and a line of
plain English under it. No icon — the bar glyph beside "CPL · Recent form" was
decoration that competed with the title and explained nothing.

| was | is |
| --- | --- |
| `CPL · Recent form` + bar icon | **Last 5 matches** / "The club's result, and his rating for it" |
| `CAREER · 5 SEASONS` (uppercase, muted) | **Career record** / "5 seasons · one row per competition" |

The old titles were abbreviations of things the reader had not been told yet:
*whose* form, over how many games, and what the number in each row meant. The
sub-lines carry that, so the rows need no decoding.

"one row per competition" is load-bearing, not filler — the table shows seven
rows above a five-season count, and without that line the mismatch looks like
a bug rather than two cup runs. The subtitle also swaps when a player has no
published rating, so the panel never promises a column it cannot fill.


## Project layout

`src/README.md` holds the map and the rules. The short version of what this
pass changed, and why each thing was wrong:

**`App.css` was 3,276 lines.** Split into `src/styles/*.css`, one file per area,
numbered because the cascade is ordered — `14-light-theme.css` overrides rules
above it, so resequencing breaks light mode silently. The split was verified by
building before and after: **the emitted CSS is byte-identical** (same md5), so
nothing moved in the cascade.

**`components/` was a junk drawer** holding a hook, a pure helper and the nav
config alongside actual components. Those are now `hooks/`, `lib/` and
`navigation.ts`. What is left in `components/` is only what two or more views
share.

**Four things were written twice.** None of them were caught by the compiler,
because duplicates type-check fine:

| duplicated | was | now |
| --- | --- | --- |
| `isKeeper` | identical body in `PlayerDetail` and `PlayerProfile` | `data/squad.ts` |
| `Aura` | three copies differing only in mote count | `components/Aura.tsx`, count as a prop |
| table `Row` / `Season` | Home and TableView had drifted — Home typed `zone` as a loose `string` | `data/standings.ts` |
| `Match` / `Side` / `outcome` | Fixtures had its own, returning `null`; `form.ts` asserted non-null | `form.ts` — `outcomeOf` is nullable, `outcome` throws if misused |

**Types lived inside a component.** `Player` was exported from
`PlayerDetail.tsx`, so views imported their data shape from a sibling
component. That is the root cause of the duplication above; it now lives in
`data/squad.ts`.

**The two biggest files were split by what they draw.** `Home.tsx` (446 lines)
became `views/home/` with one file per card; the squad page became
`views/squad/` with `PlayerCard`, `ClubHero`, `RecentFormPanel` and
`CareerTable` beside it. Largest view file is now ~115 lines.

Removed as unreferenced: `src/assets/` (Vite's stock `react.svg`/`vite.svg`
plus an unused `hero.png`), `public/favicon.svg`, `public/icons.svg`. The repo
is not under version control, so these were copied aside before deletion rather
than simply removed.

## Home: season leaders, and what a card may claim

`Leading this season` sits beside `Squad spotlight`, and the pair only works
because they answer different questions. The spotlight is career — 56 goals,
108 appearances, the armband. The leaders card is the current league campaign
alone, which is why a 7-goal season sits next to a 56-goal career without
either looking wrong.

Two rules keep it honest:

- **A metric nobody has registered does not get a row.** "Top scorer — 0 goals"
  asserts a standing nobody holds. If the season has produced no numbers at
  all, the card removes itself from the grid rather than showing four zeros.
- **Clean sheets are a keeper metric.** Outfield players return `null` rather
  than 0, so an unused substitute cannot top a column he was never in.

Level on a metric, the player who needed **fewer appearances** leads.

Card heights in `.home-grid` are `align-items: stretch`, so cards sharing a row
end level. That makes a tall card everyone else's problem: the Facebook embed sets the
height of its row, which is why the video card beside it pushes its footer down
with `margin-top: auto` rather than leaving a void.

## The Facebook pages

Two different pages, doing two different jobs:

- The **nav chip** carries **Just Visakha - សេះខៀវ** (`/justvisakha`), the
  supporters' page this site belongs to. សេះខៀវ is "Blue Horse" in Khmer.
- The **home card** embeds the club's own **Visakha FC - Pride of Cambodia**
  (`/visakhafc`, 325K followers) — the page to follow for official news.

The club nickname in the hero and on the squad page is still "Blue Horse",
because that is the club's nickname and not either page's name.

`src/data/social.ts` is hand-written and deliberately outside `generated/`:
Facebook serves pages behind a login wall and blocks automated requests, so no
sync script can refresh it the way `sync:club` and `sync:videos` refresh theirs.

The timeline is Facebook's official Page Plugin, embedded so the posts appear
on the site rather than behind a click. Three things about it:

- **It needs a pixel width.** Handing the plugin a percentage gives a fixed
  340px box floating inside a wider card, so the width is measured from the
  card with a `ResizeObserver` and fed back into the embed URL. It has no API
  to re-lay-out in place, hence the remount on resize (`key={width}`).
- **`hide_cover` and `small_header` do nothing.** Both are sent, and verified
  arriving in the iframe URL; the current plugin ignores them. The header is a
  fixed slab roughly 340px tall, so the only way to show more posts is a taller
  frame — hence 560, and hence `.card--clip .clip__meta { margin-top: auto }`,
  which spreads the neighbouring card's content over the height the embed sets
  for the row instead of leaving a void under it.
- **It has no dark variant.** It paints its own white Facebook surface, so the
  card gives it a white plate to sit on rather than letting it punch a bright
  hole in a dark grid.

It also loads Facebook's scripts into the page — a tracking consideration that
comes with the official embed, chosen over a hand-harvested snapshot because
the posts stay current.

## No back button

`TopBar` used to open with a circular back chevron beside the title on every
screen. Nothing ever passed `onBack`, so it had been a decorative control that
did nothing when clicked — and it implied a navigation history the app does not
have: the top nav switches views with `useState`, there is nowhere to go back
to. The prev/next chevrons in the player overlay are a different control and
still work.

## The top bar

Three things were wrong with it, none of them visible in a screenshot:

- **No focus ring anywhere.** The bar is the first thing a keyboard user tabs
  into and nothing indicated where focus was. The ring uses
  `--accent-bright`, not `--accent`: the plain accent is a deep indigo that
  measures **2.36:1** against the near-black bar, under the 3:1 WCAG asks of a
  focus indicator. The bright token gives 4.25:1 dark and 9.15:1 light.
- **The pill strip scrolled with no cue.** Its scrollbar is hidden, so below
  ~860px the sections past the edge were simply invisible. A mask fades
  whichever edge still has content behind it, and the active pill is scrolled
  into view when the section changes.
- **The theme toggle looked inert** — the track never responded to hover, so
  it read as a label rather than a switch.

## The rank card on a phone

`.hero__rank` is `flex: 0 0 auto`, so once the hero wraps it kept its intrinsic
193px and stranded ~90px of dead space beside it on a 375px screen. Below
680px it now takes the full width and rearranges to use it: rank and "Full
table" share the top line, the three figures spread across the bottom behind a
rule.

680px is not arbitrary — it is measured. The hero is still side by side at
690px and 700px with no gap, so the breakpoint sits exactly where the flex
container actually starts wrapping; a larger number would have stretched the
card while it still had a neighbour.

**The rules live at the end of `13-home.css`, not in `11-responsive.css`.**
That file is `@import`ed *before* the home sheet, so at equal specificity the
base `.hero__rank` rules would have won and the media query would have done
nothing at all — silently, with no error anywhere. Anything overriding a home
rule at a breakpoint has to go after it.

## The sync scripts wrote where nothing read

Moving the generated JSON into `src/data/generated/` during the restructure
left all three scripts still pointing `DATA_DIR` at `src/data/`. They kept
scraping, kept reporting success — `wrote 5 seasons → src/data/fixtures.json` —
and wrote files the app does not import. Nothing failed. The site simply never
changed, which is the worst possible way for this to break: a sync that errors
gets fixed, a sync that lies gets trusted.

It surfaced only because a fixture refresh produced no visible change, and the
tell was `git status` showing **untracked** `src/data/club.json` — a path that
should not exist.

`DATA_DIR` now carries a comment saying why it points at `generated/`. If a
fourth script is ever added, copy that constant rather than writing the path
fresh.

## Two kinds of missing rating

`sofascore.json` is a hand-harvested snapshot with a `captured` date, while
fixtures refresh from a script. So the fixture list outruns the ratings, and a
match can have no rating for two unrelated reasons:

- **N/A** — he did not play, or came on too late to be rated.
- **–** — the match was played after the snapshot was taken.

Conflating them put a falsehood on the page: after the 12 December win the
panel showed N/A against a match several players started, under a note saying
"he did not play". The row now compares the match date with `SOFA_CAPTURED`,
and the footnote explains the second marker only when a row actually uses it.

## One countdown, two screens

`Countdown` moved from `views/home/` to `components/` when Fixtures started
using it — the rule from `src/README.md`: a component used by one page lives
in that page's folder, one used by two or more lives in `components/`.

On Fixtures it renders inside the next-match card, which only appears for a
season with matches left to play. Picking 2025/26 from the season bar
therefore cannot leave a clock ticking towards a game that finished a year ago.

## The Just Visakha badge

`public/brand/just-visakha.png` is the fan page's own logo, supplied by the
page owner and processed to sit in the nav chip. Three things had to happen to
it, and the order matters:

1. **The paper background came off by flood-filling inward from the edges**, not
   by removing white globally. The horse's mane and highlights are white too;
   a global cut punches holes in them. Pixels enclosed by the artwork's dark
   outlines are never reached by a fill that starts at the border.
2. **The white sticker rim was put back** by growing the artwork mask ~10px into
   the cleared background. Without it the navy shield all but vanished against
   the near-black bar — the first attempt read as a faint gold outline around
   nothing. The rim is part of the original design, and it is what makes the
   badge legible at 26px.
3. **The Khmer wordmark was cropped off.** It overlaps the shield's bottom
   point, so there is no cut that keeps the whole shield and loses all of the
   text; at chip size the letters are illegible noise, and the chip already
   spells សេះខៀវ in live text beside it. The cut is at 66% of the logo's
   height, chosen by comparing renders at the actual 26px.

Exported at 96px tall — about 4x its rendered size — so it stays sharp on a
retina display.
