import { PlayIcon } from '../../components/icons'
import { CHANNEL as channel, LATEST_VIDEO as LATEST } from '../../data/videos'
import type { GoTo } from './shared'

export function LatestClip({ go }: GoTo) {
  return (
    <article className="card card--clip">
      <header className="card__head">
        <h3>Latest from the channel</h3>
        <a className="link-btn" href={channel.subscribeUrl} target="_blank" rel="noreferrer">
          Subscribe
        </a>
      </header>

      <button type="button" className="clip" onClick={() => go('video')}>
        <span className="clip__thumb">
          <img src={`https://i.ytimg.com/vi/${LATEST.id}/hqdefault.jpg`} alt="" loading="lazy" />
          <span className="play-btn play-btn--lg">
            <PlayIcon />
          </span>
          <span className="thumb__duration">{LATEST.duration}</span>
        </span>
        <span className="clip__text">
          <strong>{LATEST.title}</strong>
          <small>
            {LATEST.published} · {LATEST.views}
          </small>
        </span>
      </button>

      <p className="clip__meta">
        {channel.subscribers} subscribers · {channel.videoCount} videos
      </p>
    </article>
  )
}

/* -------------------------------------------------------------- honours */
