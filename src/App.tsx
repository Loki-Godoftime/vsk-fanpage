import { useState } from 'react'
import './styles/index.css'
import { TopNav } from './components/TopNav'
import type { TabId } from './navigation'
import { useTheme } from './hooks/useTheme'
import { Achievements } from './views/Achievements'
import { Fixtures } from './views/Fixtures'
import { Home } from './views/home/Home'
import { LatestVideo } from './views/LatestVideo'
import { PlayerProfile } from './views/squad/PlayerProfile'
import { TableView } from './views/TableView'

export default function App() {
  const [tab, setTab] = useState<TabId>('home')
  const { theme, toggle } = useTheme()

  return (
    <div className="app">
      <TopNav active={tab} onChange={setTab} theme={theme} onToggleTheme={toggle} />

      <main className="app__content">
        {tab === 'home' && <Home go={setTab} />}
        {tab === 'video' && <LatestVideo />}
        {tab === 'table' && <TableView />}
        {tab === 'fixtures' && <Fixtures />}
        {tab === 'profile' && <PlayerProfile />}
        {tab === 'achievements' && <Achievements />}
      </main>
    </div>
  )
}
