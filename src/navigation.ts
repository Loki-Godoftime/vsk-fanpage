import type { ComponentType } from 'react'
import type { StringKey } from './i18n/strings'
import { CalendarIcon, HomeIcon, PlayerIcon, TableIcon, TrophyIcon, VideoIcon } from './components/icons'

export type TabId = 'home' | 'video' | 'table' | 'fixtures' | 'profile' | 'achievements'

export type Tab = {
  id: TabId
  /* The label is a lookup key, not text: the bar is rendered in whichever
   * language is active, so the English wording cannot live here. */
  labelKey: StringKey
  icon: ComponentType<{ size?: number }>
}

export const TABS: Tab[] = [
  { id: 'home', labelKey: 'nav.home', icon: HomeIcon },
  { id: 'video', labelKey: 'nav.video', icon: VideoIcon },
  { id: 'table', labelKey: 'nav.table', icon: TableIcon },
  { id: 'fixtures', labelKey: 'nav.fixtures', icon: CalendarIcon },
  { id: 'profile', labelKey: 'nav.squad', icon: PlayerIcon },
  { id: 'achievements', labelKey: 'nav.achievements', icon: TrophyIcon },
]
