import channel from './generated/channel.json'
import videos from './generated/videos.json'

/** A clip from the club's YouTube channel, as `npm run sync:videos` writes it. */
export type Video = {
  id: string
  title: string
  kind: string
  duration: string
  views: string
  published: string
}

export const CHANNEL = channel
export const VIDEOS = videos as Video[]

/** Newest first in the file. */
export const LATEST_VIDEO = VIDEOS[0]

export const thumbUrl = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`

/** nocookie host + no related-channel suggestions when the clip ends. */
export const embedUrl = (id: string) =>
  `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`
