# Source layout

```
src/
  main.tsx        mounts <App>
  App.tsx         holds the active tab; no router, just useState
  navigation.ts   TabId + the TABS list the top nav renders

  data/           everything that knows the shape of the data
    generated/    JSON written by the scripts in /scripts — never hand-edit
    squad.ts      Player/CareerRow types, SQUAD, isKeeper, seasonCount
    form.ts       fixtures: Match/Side/Season, recentForm, outcome, CURRENT_SEASON
    standings.ts  league table: Row/Season, CURRENT_TABLE, HOME_SLUG
    videos.ts     YouTube clips: Video, LATEST_VIDEO, thumb/embed URLs
    honours.ts    the four real trophies, hand-written
    sofa.ts       per-player Sofascore ratings (hand-harvested — see DESIGN-NOTES)

  views/          one folder per page, or one file if it is small enough
    home/         Home.tsx + one file per card (Hero, NextUp, MiniTable, …)
    squad/        PlayerProfile.tsx, PlayerCard, ClubHero,
                  PlayerDetail + RecentFormPanel, CareerTable
    Achievements.tsx  Fixtures.tsx  LatestVideo.tsx  TableView.tsx

  components/     shared across two or more views only
  hooks/          useTheme
  lib/            pure helpers with no React in them
  styles/         see styles/index.css — numbered, cascade order matters
```

## The rules this follows

**Types live next to their data, not inside a component.** `Player` used to be
exported from `PlayerDetail.tsx`, so every view imported its own data shape out
of a sibling component. That is how `isKeeper` ended up written twice with the
same body, and how Home and TableView drifted to different types for the same
league-table row.

**`components/` is for things two or more views use.** A component used by one
page lives in that page's folder. Before this pass the folder also held a hook,
a pure string helper and the nav config, none of which are components.

**`data/generated/` is output, not source.** Re-running `npm run sync:club`
overwrites it. Anything hand-written — honours, the Sofascore snapshot — sits
one level up so a sync cannot silently eat it.

**Styles are numbered because the cascade is ordered.** `14-light-theme.css`
overrides rules defined above it; moving it earlier breaks light mode with no
error anywhere.
