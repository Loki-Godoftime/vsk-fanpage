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
hand-edit. `honours.ts` is hand-written and sits one level up, where no sync
can eat it.

One caveat worth knowing: **`sofascore.json` has no sync script, but it is not
unsyncable.** Sofascore answers a server-side request — curl, node, `fetch`
from a script — with `403`, which is why `npm run sync:club` cannot touch it.
Its own JSON API answers `200` to a page running on the site's own origin, so
the file is refreshed by running the harvest in a browser on sofascore.com and
writing the result here. The UI prints the capture date either way. The file's
own `_comment` describes the shape and the two filters that matter; see
`DESIGN-NOTES.md` for the longer version.

Note that it lives in `src/data/generated/` despite being refreshed by hand,
so a future `sync:` script writing that directory wholesale would delete it.

## Reading the code

- `src/README.md` — the source layout and the rules it follows
- `DESIGN-NOTES.md` — why things are built the way they are, and the traps
  found along the way (Khmer typography, roster joins, cascade order)

## Credits

Club data from [cpl-cambodia.com](https://cpl-cambodia.com) and
[Wikipedia](https://en.wikipedia.org/wiki/Visakha_FC). Player ratings from
Sofascore. One portrait by Maria Welter, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/),
cropped. This is a fan project and is not affiliated with Visakha FC.
