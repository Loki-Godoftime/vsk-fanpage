import type { ComponentType } from 'react'
import { CalendarIcon, HomeIcon, PlayerIcon, TableIcon, TrophyIcon, VideoIcon } from './components/icons'

export type TabId = 'home' | 'video' | 'table' | 'fixtures' | 'profile' | 'achievements'

export type Tab = {
  id: TabId
  label: string
  icon: ComponentType<{ size?: number }>
}

export const TABS: Tab[] = [
  { id: 'home', label: 'Home', icon: HomeIcon },
  { id: 'video', label: 'Content', icon: VideoIcon },
  { id: 'table', label: 'Table', icon: TableIcon },
  { id: 'fixtures', label: 'Fixtures & Results', icon: CalendarIcon },
  { id: 'profile', label: 'Squad', icon: PlayerIcon },
  { id: 'achievements', label: 'Achievements', icon: TrophyIcon },
]
