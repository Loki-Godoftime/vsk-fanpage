import { useEffect, useRef, useState } from 'react'
import { ChevronRight } from '../../components/icons'
import { OFFICIAL, facebookEmbed } from '../../data/social'
import { useT } from '../../i18n/context'

/*
 * Tall enough to show actual posts rather than just a header and a Follow
 * button — the embed exists to bring the page's content onto the site. The
 * grid gives cards in a row equal height, so this does set the height of the
 * row it sits in.
 */
const HEIGHT = 560

/**
 * The fan page's own timeline, via Facebook's official Page Plugin.
 *
 * The plugin is an iframe that renders at a fixed pixel width, so the width is
 * measured from the card and fed back into the embed URL — handing it a
 * percentage silently yields a 340px box floating in a wider card. Remounting
 * on resize is deliberate: the plugin has no API to re-lay-out in place.
 */
export function FacebookPage() {
  const t = useT()
  const hostRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const el = hostRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      // Facebook clamps the plugin to 180–500px; anything outside is ignored.
      const w = Math.max(180, Math.min(500, Math.floor(entry.contentRect.width)))
      setWidth((prev) => (Math.abs(prev - w) > 8 ? w : prev))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <article className="card fbcard">
      <header className="card__head">
        <div className="card__titles">
          <h3>{t('home.fbTitle')}</h3>
          <p className="card__sub">{OFFICIAL.name}</p>
        </div>
        <a className="link-btn" href={OFFICIAL.url} target="_blank" rel="noreferrer">
          {t('home.follow')} <ChevronRight size={14} />
        </a>
      </header>

      <div className="fbcard__host" ref={hostRef} style={{ minHeight: HEIGHT }}>
        {width > 0 && (
          <iframe
            key={width}
            className="fbcard__frame"
            src={facebookEmbed(OFFICIAL, width, HEIGHT)}
            width={width}
            height={HEIGHT}
            style={{ border: 'none', overflow: 'hidden' }}
            scrolling="no"
            frameBorder="0"
            allowFullScreen
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
            title={`${OFFICIAL.name} — recent posts on Facebook`}
            loading="lazy"
          />
        )}
      </div>
    </article>
  )
}
