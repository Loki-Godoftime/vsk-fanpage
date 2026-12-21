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

## The Just Visakha chip is text only

The nav chip carrying the fan page's name is plain text. A version with the
page's badge beside it was built and removed: at chip size the shield read as
a dark smudge against the near-black bar, and it competed with the Khmer in
the name rather than supporting it.

The processed asset is in git history (`ff875e8`,
`public/brand/just-visakha.png`) if it is ever wanted again:

    git checkout ff875e8 -- public/brand/just-visakha.png

Worth keeping from that attempt, if a badge is ever added anywhere:

- **Cut the paper background by flood-filling inward from the edges**, never by
  removing white globally — the horse's mane and highlights are white too, and
  a global cut punches holes through them.
- **Keep the white sticker rim.** Grown back ~10px into the cleared area, it is
  the only reason a navy shield is legible on a dark bar.
- **Size artwork by height, not into a square box.** The logo is wider than
  tall, so `object-fit: contain` in a square fits it by width and strands dead
  space above and below — it looks small whatever size you give it.

## Two languages, and what each one is allowed to say

The site runs in English or Khmer, chosen with the pill beside the theme
switch and remembered in `localStorage`. `<html>` carries both `lang` and
`data-lang`, so the stylesheet and a screen reader agree on which it is.

The split is strict, and it is the point:

- **The site's own words** — headings, labels, buttons, empty states — live in
  `src/i18n/strings.ts`, written out in both languages.
- **CPL's words** — club names, player names, positions — are never
  translated here. They are fetched from CPL *in Khmer* and stored beside the
  English on the same record (`nameKm`). `n(en, km)` picks one at render time.

So a re-sync updates both languages at once, and a Khmer club name can never
drift away from the English one beside it, because nobody here is maintaining
a second list.

Where CPL has no Khmer — seven foreign players, who come back in Latin —
`nameKm` is null and the English name shows in the Khmer UI. That is what CPL
itself does, and it beats inventing a transliteration.

### The language control shows both options, not a toggle

`EN` and `ខ្មែរ`, each set in its own script, with the active one carrying a
raised plate — not just a colour, so it survives a colour-blind reader and a
dim screen. Each option carries its own `lang` attribute, so a screen reader
pronounces `ខ្មែរ` as Khmer rather than reading it as English.

The first version was a single toggle labelled in the language it switched
*to*. That is a riddle: it has to be read and reasoned about before it can be
used, and it never says which language you are currently in. Two buttons state
the choice and the current state at a glance, and picking the language you are
already in is a no-op rather than a surprise.

One sizing trap came out of this. The control holds a Khmer label in **both**
languages, so it is already sized for the taller Khmer line box — and the
blanket Khmer-mode padding in `17-khmer.css` applied on top of that took it to
41px beside a 28px theme toggle. It is deliberately excluded from that rule.

### Two fonts, one job each

Kdam Thmor Pro is the display face, on titles only. Kantumruy Pro is
everything else. Both carry Latin as well as Khmer, so a mixed line renders in
one typeface instead of breaking at the script boundary — which is why the
Latin system stack sits *behind* them as a fallback, not in front.

They are vendored into `public/fonts/` by `npm run sync:fonts` rather than
linked to `fonts.googleapis.com`: the same reason crests and player photos are
downloaded. Asking for the variable axis instead of five static weights took
the payload from 465 KB to 111 KB.

### Khmer is never letter-spaced

`17-khmer.css` kills `letter-spacing` under `[data-lang='km']` with
`!important`, which is not a shortcut. Khmer stacks diacritics above and below
the base consonant and hangs subscript consonants beneath it; the font places
those marks relative to the glyph they belong to. Tracking slides the base
glyph out from under its own marks and a mark lands over the neighbouring
letter. It does not look loose — it misreads. The rule is absolute, so an
escape hatch could only ever be a bug.

The same block gives pills and chips more vertical room: Khmer reaches further
above and below the baseline than Latin, so a box sized to Latin crops it.

### Dates are hand-rolled, because Intl lied

`Intl.DateTimeFormat.supportedLocalesOf(['km-KH'])` returns an **empty array**
in the browsers this targets — there is no Khmer locale data. Asking for
`km-KH` does not throw and does not warn: it silently falls back to the
runtime default, which rendered American `Sat, Dec 12, 2026` on a page that
was otherwise entirely Khmer. `src/i18n/dates.ts` spells out nineteen words
instead. A table that always renders beats an API that quietly degrades.

Numerals stay Latin in both languages. Khmer numerals are correct in prose,
but every date here sits beside scores and table columns aligned in
`tabular-nums`; switching only the dates would break that alignment.

### Language detection reads the order, not the set

A Cambodian browser typically reports `['en-US', 'en-KH', 'km-KH']` — English
first, Khmer still present. The first version asked "does `km` appear
anywhere?" and handed Khmer to readers who had asked for English. It now walks
the list in order and takes the first entry naming either language.

## The match summary screen

Tapping any fixture or result opens a summary: the scoreline, the half-time
score, and the event timeline. It is an overlay, not a tab, following
PlayerDetail — the list behind it keeps its season, filter and scroll
position, so closing returns you to the row you tapped.

Scope is deliberately CPL's *summary* panel and nothing else. Lineups are a
separate panel there carrying 42 player rows per match; they are not synced,
so there is nothing here that can render half-populated.

### Event kind comes from the icon, not the label

`type` is derived from CPL's event icon filename, not its label text. The
label is prose and changes with the site language; the icon does not. Colour
and icon are driven by `type`, so they survive translation — which is exactly
what the label does not do.

### Coverage is partial, and says so

94 of 125 played matches have a timeline. The 2022 season has **none** — CPL
never published events that far back. A match without one still opens and
shows its scoreline with a line saying no timeline was published, rather than
an empty screen that looks broken.

### The phone layout loses a dimension, so it replaces it

Above 620px, events sit in the column of the club that caused them: which side
scored is legible before a word is read. Below it the columns collapse into
one and that signal is gone — so each card grows the club's crest, which is
hidden again as soon as the columns return.

### Every animation is an entrance

The spine draws downward, minute pills pop, and event cards slide in from
their own side on a stagger that follows the spine. Then it stops. Nothing
loops: a timeline that keeps moving competes with the text, and this screen
exists to be read. `prefers-reduced-motion` removes the travel *and* the
delays — staggering content with the movement taken out is just text arriving
late for no visible reason.

### Match rows are buttons now

They used to be links out to CPL. Since they open an in-app screen they are
`<button>`s, which meant resetting the font, border and alignment a link got
for free — and adding a focus ring, which a styled `border: 0` button does not
get at all.

## The anniversary hero

Visakha was founded in 2016, so 2026/27 is its tenth season and the club has
been running a 10th-anniversary campaign. The home page opens on it: the
club's own night photograph of the stadium, the year count in gold, and the
fireworks in the picture brought to life.

### The number is derived, not written

`Hero.tsx` reads the founding year off the club record and the season's first
year off its label, and subtracts. No "10" appears anywhere in the source. The
point is not cleverness — it is that the banner cannot go stale while saying
something confident.

It shows **only on fifth years**. A panel this loud is a campaign, not
furniture; without the gate the page would quietly start announcing an "11th
anniversary" next August and look like nobody was watching. Next season the
hero silently returns to its ordinary self and nothing needs editing.

### The stage is sized to the picture, not to the hero

The obvious way to hang a photo behind a hero is `background-size: cover` on
the panel. That was the first attempt and it was wrong, for a reason worth
writing down.

The animated bursts have to land on the bursts *already painted in the
photograph* — that is the whole effect, still fireworks appearing to fire. So
their positions are percentages of the picture. `cover` crops, and it crops
differently at every width, so those percentages slide off their targets: on a
946px hero the bursts sat about 40px outward from the painted ones, and on a
phone the crop was severe enough to bury the content in the middle of the
stadium.

So `.anniv-stage` carries the photo itself at the photo's own aspect ratio
(`aspect-ratio: 1532 / 672`, `background-size: 100% 100%` — no crop is
possible). A percentage now means the same point in the picture at every
width, and the hero's existing `overflow: hidden` trims whatever hangs out.

On a phone that same property is what makes the zoom safe: the stage is set to
`width: 190%; left: -45%`, which enlarges the picture to find the stadium in
it **without** disturbing a single burst position, because the bursts are
positioned against the stage rather than against the hero.

### It is a photograph, so it ignores the theme

A night photo cannot flip to a day one. The panel opts out of light mode the
same way the player photos do — the scrim tokens were already built to darken
in *both* themes for exactly this reason.

Re-declaring `--ink-rgb` alone was not enough, and the reason is worth
keeping. `--muted` is declared on `:root` as `rgb(var(--ink-rgb) / 0.62)`, and
custom properties resolve where they are **declared**, not where they are
used. By the time a child reads `--muted` it has already been flattened to a
literal colour using the root's ink. Overriding ink lower down changes
nothing. Every derived token has to be restated on the panel, or light mode
hands it near-black text on a near-black sky.

### Two scrims, not one

The top one keeps the gold mark off a bright burst; the bottom one is what
makes body text legible over a lit stadium. A single flat overlay heavy enough
to do both greys the photograph out.

On phones the bottom scrim reaches further up and harder, and that is a
deliberate retreat. There is no room on a 375px screen to put the club line
clear of the lit stands: the mark alone is most of the frame. Chasing it with
geometry does not work either — the mark scales on `vw` and the stage on the
hero's width, so the two never stay in step across the breakpoint range. A
stronger scrim is width-independent and always correct.

### The mark is a logo, so it does not translate

"10th Anniversary" stays English on the Khmer site. It is the club's campaign
lockup — the same artwork on the shirts and the stand — so it is treated as a
logo rather than as a sentence, and the element carries `lang="en"` to say so.

That has a consequence the Khmer stylesheet cannot anticipate.
`17-khmer.css` strips letter-spacing from every element with `!important` and
re-leads every `span`, both correct for Khmer script and both wrong for a
Latin lockup that is tracked out on purpose. `19-anniversary.css` loads after
it and restates tracking and line-height for the three parts of the mark.

The line-height restatement is the one that actually bit. The first version
said `line-height: inherit`, which inherited straight back into
`[data-lang='km'] body { line-height: 1.75 }` — so on the Khmer page the
wordmark dropped a visible gap below the numeral while every measurement
looked fine in isolation. The override has to name the number.

### 3D numerals need two copies of the text

The face of the numeral is a gradient clipped to the glyphs
(`background-clip: text` with `color: transparent`). CSS paints in the order
background → text-shadow → text, which means a text-shadow on that same
element lands **on top of** the clipped gradient and floods the glyph
interiors. There is no stacking trick that fixes it.

So the numeral is rendered twice: a depth copy behind carrying a thirteen-layer
shadow ramp, and the gradient face in front. The depth copy is `aria-hidden`
so screen readers hear "10th" once.

The extrusion steps are in `em`, not px, so the depth stays in proportion as
the clamp resizes the mark between a phone and a desktop. The matching
`padding-bottom: 0.2em` on the numeral exists because **text-shadow takes no
part in layout** — without it the extrusion hung over the wordmark below.

### Fireworks: the hard part was not the animation

Each burst is sparks laid out so their own centres sit exactly on the burst
point, which makes the default `transform-origin` the burst point too — so
`rotate(var(--a)) translateY(var(--r))` throws them outward with no origin
fiddling, and since a spark's long axis is already Y, it points the way it
travels.

Two attempts failed before it looked right, both for the same underlying
reason — evenly distributed values look designed, not exploded:

1. **Uniform radius** drew a cartwheel. Every spark reached the same distance
   at the same moment.
2. **Radius varying smoothly with angle** drew the same ring, off-centre. The
   variation has to *scatter*, not sweep. Stepping 4/11 of the way round a
   cycle per spark puts a long throw next to a short one; the short throws
   also fill the hollow middle that a ring leaves behind.

Gravity is the cheapest trick here: the sparks do not arc individually, the
whole burst shell sags 16px after it opens. At this size nobody can tell.

### What a still frame has to survive

`prefers-reduced-motion` drops the animated bursts **entirely** rather than
freezing them — a burst stopped mid-flight reads as debris. Nothing is
actually lost: the photograph underneath has its own fireworks in it already,
which is the whole premise of where the animated ones were placed.

## The hero fitted differently in each language

The anniversary panel is a photograph with a fixed composition: the lockup
belongs over the stands, and the painted fireworks have to sit under the
animated ones. Switching EN → KM broke that. The hero grew from 540px to
710px, the photo stayed 416px tall, and the bottom 294px of the panel was flat
black. Same picture, two different crops of it.

Two things were wrong, and only one of them was the obvious one.

The stage was sized from the panel's **width** — `width: 100%` plus
`aspect-ratio`, which fixes the photo's shape but lets its height fall wherever
the ratio puts it. Any panel taller than that is padding. Sizing from
**height** instead (`height: 100%`, `width: auto`, `min-width: 100%`, still
with `aspect-ratio`) fills a panel of any height and overflows sideways, which
is the harmless direction: the interesting part of the photo is horizontally
centred. That closed the 294px gap to 0.

But the panel should not have been 710px in the first place, and the cause was
the Khmer stylesheet reaching into English text. `17-khmer.css` sets
`[data-lang='km'] span { line-height: 1.75 }` to stop Khmer diacritics
clipping. The anniversary numeral is `.anniv__num`, which was pinned — but the
numeral is rendered **twice**, as `.anniv__depth` and `.anniv__face` (see the
section above), and those two are `<span>`s. The selector caught them. The
mark was 186px tall in English and **329px** in Khmer, and the panel grew to
fit it.

Pinning all three — the wrapper and both inner copies — leaves 27px between
the two languages, down from 170px, which is the Khmer body text around the
mark doing what it should. Measured after:

```
en: { heroH: 540, numH: 186, stageW: 1231, gap: 0 }
km: { heroH: 567, numH: 186, stageW: 1292, gap: 0 }
```

This is the third bug of exactly this shape in this file — letter-spacing,
then `line-height: inherit`, now this. The lesson each time: a `[data-lang=km]
<tag>` selector reaches every element of that tag inside the language, and
"this element is English" is not something the element can declare. Anything
that must stay English needs an explicit counter-rule naming it, and when a
component renders the same text more than once, every copy needs naming.

## The mobile drawer, and where `position: fixed` stops being fixed

Below 680px the six-tab pill rail does not fit, so it becomes a hamburger and
a slide-in drawer. The interesting part was not the animation.

The drawer was first written as a child of `<header class="topnav">`, which is
where its state and its button live. It rendered as a 73px sliver — a
full-height panel clipped to exactly the height of the bar. `.topnav` carries
`backdrop-filter: blur(18px)`, and **a filtered element becomes the containing
block for `position: fixed` descendants**. Inside the header, `fixed` meant
"fixed to the bar". The fix is structural: `TopNav` returns a fragment, and
the drawer is a sibling of the header rather than a child, out where `.app`
has no filter and `fixed` means the viewport again. `transform` and `filter`
do the same thing; a backdrop blur on a sticky bar is a common way to acquire
this bug without touching the overlay at all.

The scroll lock has a second, independent guard. The page scrolls in
`.view--scroll`, not on the body, so the lock is `[data-nav-open] .view--scroll
{ overflow: hidden }`. Growing the viewport past the breakpoint hides the
drawer in CSS but does not close it in React, so the flag — and the lock —
could outlive the visible drawer, leaving the page unscrollable with nothing
on screen to explain why. `TopNav` does drop the flag on `resize` (its first
version watched a `matchMedia` change event, which did not fire under test;
`resize` does). But the rule is also scoped inside `@media (max-width: 680px)`,
so above the breakpoint there is no declaration left to strand. Belt and
braces, deliberately: the JS path is the tidy one, the CSS path is the one
that cannot fail.

Verified: full-height panel, scrim and Escape both close, picking a tab
navigates and closes, focus moves to the close button on open and back to the
burger on close, the drawer is `inert` and `visibility: hidden` when shut, and
above 680px it is `display: none` with the pill rail back. Khmer labels do not
clip.

### What the match summary screen turned up

Checking the drawer over a match summary found two things, and the one that
looked alarming was fine.

Picking a destination from the drawer while a match is open does the right
thing already: the overlay closes, the drawer closes, and the chosen view is
underneath. (A drawer that rendered blank there was a screenshot caught
mid-animation, not a bug — the rows were present at full opacity a frame
later.)

The real finding was that `.pstage` — the match summary and the player detail
— covers the viewport at a higher z-index than the bar, and *painted over is
not gone*. Every control in the bar stayed in the tab order underneath it. A
pointer could not reach them, so this never showed up by clicking; a keyboard
or screen-reader user on a match summary could tab to a hamburger that was not
on screen and open a menu over the match. That predates the drawer — the pill
rail, the language switch and the theme toggle were all reachable the same
way; the drawer just added a seventh control to the pile.

The fix is `.app:has(.pstage) .topnav { visibility: hidden }`.
`visibility: hidden` rather than `opacity: 0` or `pointer-events: none`
because it is the one that also removes the subtree from the tab order, and
`:has()` rather than a flag so the rule lives with the overlay that causes it
instead of making both stage components tell the bar when they open. The
overlay already covers the bar completely at every width, so nothing is lost
visually.

That fix also closed the second finding before it could matter. The scroll
lock only froze `.view--scroll`, but these overlays scroll inside
`.pstage__panel`, so a match timeline kept scrolling behind an open drawer.
Both scrollers are locked now, though with the bar out of reach on those
screens the drawer can no longer be opened there at all — so that line is a
fallback, not the fix. It is kept deliberately: it is one selector, the rule
above leans on `:has()`, and the combination comes back the moment anyone lets
the bar show over a stage.

## Sofascore can be refreshed after all — just not from node

The ratings file used to carry a note saying it could not be synced, because
Sofascore refuses server-side requests. The first half of that is true:
`api.sofascore.com` answers curl, node and any `fetch` from a script with a
flat `403`.

The second half was not. The same endpoints answer `200` to a page running on
the site's own origin. So the file is refreshed by opening sofascore.com in a
browser and running the harvest there — `/api/v1/player/{id}/events/last/0`
for the fixture list, then `/api/v1/event/{eventId}/player/{playerId}/statistics`
per match for the rating and minutes. There is still no `npm run sync:` for
it, and there cannot be one that runs in node, but "gathered by hand" was
overstating it.

Two filters matter, and both were learned by getting them wrong:

- **Only matches where Visakha is one of the two teams.** A player's event
  feed also carries national-team games. The venue and result columns here are
  written from Visakha's point of view, so a Cambodia vs Hong Kong fixture
  came out as a loss "away to Hong Kong" — meaningless in a club form table.
- **Sofascore merges duplicate player records.** Five of the 21 stored IDs
  404ed on `/events` while still resolving on `/player/{id}` with the right
  name and club, which makes the breakage look like a network error rather
  than a stale ID. The canonical IDs come from
  `/api/v1/team/291651/players`; that is the list to trust when an ID stops
  working.

Opponent names are Sofascore's own and differ from CPL's in places — it still
calls Royal Cambodian Armed Forces "Tiffy Army FC". Left as the source has
them, since the file is a snapshot of that source.

The file lives in `src/data/generated/` even though no script generates it,
which is a trap worth remembering: a future sync that writes that directory
wholesale would delete it.
