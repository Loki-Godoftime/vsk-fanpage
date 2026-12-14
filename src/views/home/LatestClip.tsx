import { PlayIcon } from '../../components/icons'
import { CHANNEL as channel, LATEST_VIDEO as LATEST } from '../../data/videos'
import { useT } from '../../i18n/context'
import type { GoTo } from './shared'

export function LatestClip({ go }: GoTo) {
  const t = useT()
  return (
    <article className="card card--clip">
      <header className="card__head">
        <h3>{t('home.latestClip')}</h3>
        <a className="link-btn" href={channel.subscribeUrl} target="_blank" rel="noreferrer">
          {t('home.subscribe')}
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
        {t('home.subsAndVideos', { s: channel.subscribers, v: channel.videoCount })}
      </p>
    </article>
  )
}

/* -------------------------------------------------------------- honours */
