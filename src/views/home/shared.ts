import type { TabId } from '../../navigation'

/** Every home card can send the reader to the view that holds the full story. */
export type GoTo = { go: (t: TabId) => void }

export const dayName = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
