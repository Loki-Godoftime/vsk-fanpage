import { Aura } from '../../components/Aura'
import { BarsIcon } from '../../components/icons'
import { SEASONS } from '../../data/form'
import { CLUB as club } from '../../data/squad'
import { CHANNEL as channel } from '../../data/videos'
import type { TabId } from '../../navigation'
import { FacebookPage } from './FacebookPage'
import { Hero } from './Hero'
import { HonoursStrip } from './HonoursStrip'
import { LatestClip } from './LatestClip'
import { MiniTable } from './MiniTable'
import { NextUp } from './NextUp'
import { RecentResults } from './RecentResults'
import { SeasonLeaders } from './SeasonLeaders'
import { SquadSpotlight } from './SquadSpotlight'

/* ------------------------------------------------------------------ hero */

export function Home({ go }: { go: (t: TabId) => void }) {
  const played = SEASONS[0].matches.filter((m) => m.score).length

  return (
    <div className="view view--scroll has-aura">
      <Aura />

      <Hero go={go} />

      <div className="home-grid">
        <NextUp go={go} />
        <MiniTable go={go} />
        <RecentResults go={go} />
        <SeasonLeaders go={go} />
        <SquadSpotlight go={go} />
        <LatestClip go={go} />
        <FacebookPage />
        <HonoursStrip go={go} />
      </div>

      <p className="source-note">
        <BarsIcon size={13} /> {played} of {SEASONS[0].matches.length} matches played this season ·
        standings, fixtures and squad from{' '}
        <a href={club.url} target="_blank" rel="noreferrer">
          cpl-cambodia.com
        </a>
        , roster from{' '}
        <a href={club.squadSource} target="_blank" rel="noreferrer">
          Wikipedia
        </a>
        , video from{' '}
        <a href={channel.url} target="_blank" rel="noreferrer">
          YouTube
        </a>
      </p>
    </div>
  )
}
