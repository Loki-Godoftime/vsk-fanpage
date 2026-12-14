import { useMemo, useRef, useState } from 'react'
import { TopBar } from '../components/TopBar'
import { useT } from '../i18n/context'
import { PlayIcon } from '../components/icons'
import { CHANNEL as channel, VIDEOS as ALL, embedUrl, thumbUrl, type Video } from '../data/videos'
const PAGE = 24

const KINDS = ['All', ...Array.from(new Set(ALL.map((v) => v.kind)))]


function ChannelBar() {
  return (
    <section className="channel-bar">
      <img className="channel-bar__avatar" src={channel.avatar} alt="" width="52" height="52" />

      <div className="channel-bar__text">
        <h2 className="channel-bar__name">{channel.name}</h2>
        <p className="channel-bar__meta">
          {channel.handle} · {channel.subscribers} subscribers · {channel.videoCount} videos
        </p>
      </div>

      <a className="btn-subscribe" href={channel.subscribeUrl} target="_blank" rel="noreferrer">
        Subscribe
      </a>
      <a className="btn-ghost" href={channel.url} target="_blank" rel="noreferrer">
        Visit channel
      </a>
    </section>
  )
}

export function LatestVideo() {
  const t = useT()
  const [kind, setKind] = useState('All')
  const [query, setQuery] = useState('')
  const [shown, setShown] = useState(PAGE)
  /** Which clip is loaded in the player. Null = show the poster. */
  const [playing, setPlaying] = useState<string | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const scroller = useRef<HTMLDivElement>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ALL.filter((v) => {
      if (kind !== 'All' && v.kind !== kind) return false
      return !q || v.title.toLowerCase().includes(q)
    })
  }, [kind, query])

  // The stage shows whatever was last clicked, else the newest upload.
  const stage = filtered.find((v) => v.id === selected) ?? filtered[0]
  const rest = filtered.filter((v) => v.id !== stage?.id).slice(0, shown)

  function open(video: Video) {
    setSelected(video.id)
    setPlaying(video.id)
    // The player lives at the top of the page — bring it back into view.
    scroller.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function change(next: () => void) {
    next()
    setShown(PAGE)
    setSelected(null)
    setPlaying(null)
  }

  return (
    <div className="view view--scroll" ref={scroller}>
      <TopBar title={t('vid.title')} nextLabel={t('vid.onTab', { n: ALL.length })} />

      <ChannelBar />

      <div className="video-controls">
        <div className="segmented" role="tablist" aria-label="Filter by type">
          {KINDS.map((k) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={kind === k}
              className={`segmented__btn${kind === k ? ' is-active' : ''}`}
              onClick={() => change(() => setKind(k))}
            >
              {k}
            </button>
          ))}
        </div>

        <input
          className="search"
          type="search"
          value={query}
          placeholder="Search titles…"
          aria-label="Search video titles"
          onChange={(e) => change(() => setQuery(e.target.value))}
        />
      </div>

      {!stage && <p className="empty">{t('vid.noMatch')}</p>}

      {stage && (
        <article className="feature">
          <div className="player">
            {playing === stage.id ? (
              <iframe
                key={stage.id}
                src={embedUrl(stage.id)}
                title={stage.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : (
              <button
                type="button"
                className="player__poster"
                onClick={() => open(stage)}
                aria-label={`Play ${stage.title}`}
              >
                <img src={thumbUrl(stage.id)} alt="" />
                <span className="thumb__scrim" />
                <span className="play-btn play-btn--lg">
                  <PlayIcon size={26} />
                </span>
                <span className="chip chip--solid thumb__duration">{stage.duration}</span>
              </button>
            )}
          </div>

          <div className="feature__body">
            <span className="eyebrow">
              {stage.kind} · {stage.published}
            </span>
            <h3 className="feature__title">{stage.title}</h3>
            <p className="feature__meta">
              {stage.views} · {stage.duration}
            </p>
            <div className="feature__actions">
              {playing === stage.id ? (
                <button type="button" className="btn-ghost" onClick={() => setPlaying(null)}>
                  Stop
                </button>
              ) : (
                <button type="button" className="btn-play" onClick={() => open(stage)}>
                  <PlayIcon size={15} />
                  Play here
                </button>
              )}
              <a
                className="btn-ghost"
                href={`https://www.youtube.com/watch?v=${stage.id}`}
                target="_blank"
                rel="noreferrer"
              >
                Open on YouTube
              </a>
            </div>
          </div>
        </article>
      )}

      {rest.length > 0 && (
        <section className="section">
          <h3 className="section__head">
            {kind === 'All' && !query ? 'More from the channel' : `${filtered.length} matching`}
          </h3>
          <div className="video-grid">
            {rest.map((video) => (
              <article key={video.id} className="video-card">
                <button
                  type="button"
                  className="thumb"
                  onClick={() => open(video)}
                  aria-label={`Play ${video.title}`}
                >
                  <img src={thumbUrl(video.id)} alt="" loading="lazy" decoding="async" />
                  <span className="thumb__scrim" />
                  <span className="play-btn">
                    <PlayIcon size={16} />
                  </span>
                  <span className="chip chip--solid thumb__duration">{video.duration}</span>
                </button>

                <span className="eyebrow">
                  {video.kind} · {video.published}
                </span>
                <h4 className="video-card__title">
                  <button type="button" className="link-btn" onClick={() => open(video)}>
                    {video.title}
                  </button>
                </h4>
                <p className="video-card__meta">{video.views}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      {rest.length < filtered.length - 1 && (
        <button type="button" className="load-more" onClick={() => setShown((n) => n + PAGE)}>
          Load more · {filtered.length - 1 - rest.length} remaining
        </button>
      )}
    </div>
  )
}
