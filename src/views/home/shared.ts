import { formatDayMonth } from '../../i18n/dates'
import type { Lang } from '../../i18n/strings'
import type { TabId } from '../../navigation'

/** Every home card can send the reader to the view that holds the full story. */
export type GoTo = { go: (t: TabId) => void }

export const dayName = (iso: string, lang: Lang) => formatDayMonth(iso, lang)
