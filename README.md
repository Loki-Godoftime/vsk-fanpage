# vsk-fanpage

An unofficial fan site for **Visakha FC** of the Cambodian Premier League —
squad, fixtures, league table, honours and club videos.

Built with Vite 8, React 19 and TypeScript. No router: the top nav swaps views
with `useState`. Dark and light themes follow the OS until you pick one.

## Running it

```bash
npm install
npm run dev        # http://localhost:5201
```

```bash
npm run build      # typecheck + production build
npm run lint       # oxlint
```

## Where the data comes from

Nothing is mocked — every figure on the site is scraped from a real source.

| script | writes | source |
| --- | --- | --- |
| `npm run sync:club` | `src/data/generated/club.json` | cpl-cambodia.com, with the roster from Wikipedia |
| `npm run sync:standings` | `src/data/generated/standings.json` | cpl-cambodia.com |
| `npm run sync:videos` | `src/data/generated/videos.json`, `channel.json` | the club's YouTube channel |
| `npm run sync:matches` | `src/data/generated/matches.json` | cpl-cambodia.com (per-match event timelines) |
| `npm run sync:fonts` | `public/fonts/`, `src/styles/00-fonts.css` | Google Fonts (Kdam Thmor Pro, Kantumruy Pro) |

`src/data/generated/` is output — re-running a sync overwrites it, so don't
hand-edit. Hand-written data (`honours.ts`, and the Sofascore ratings snapshot
in `sofascore.json`) sits one level up where a sync cannot eat it.

One caveat worth knowing: **`sofascore.json` cannot be synced.** Sofascore
refuses server-side requests, so it was gathered by hand and the UI prints its
capture date. See `DESIGN-NOTES.md`.

## Reading the code

- `src/README.md` — the source layout and the rules it follows
- `DESIGN-NOTES.md` — why things are built the way they are, and the traps
  found along the way (Khmer typography, roster joins, cascade order)

## Credits

Club data from [cpl-cambodia.com](https://cpl-cambodia.com) and
[Wikipedia](https://en.wikipedia.org/wiki/Visakha_FC). Player ratings from
Sofascore. One portrait by Maria Welter, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/),
cropped. This is a fan project and is not affiliated with Visakha FC.
