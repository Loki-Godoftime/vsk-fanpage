import { useState } from 'react'
import './styles/index.css'
import { TopNav } from './components/TopNav'
import type { TabId } from './navigation'
import { useTheme } from './hooks/useTheme'
import { LangProvider } from './i18n/LangProvider'
import { Achievements } from './views/Achievements'
import { Fixtures } from './views/Fixtures'
import { Home } from './views/home/Home'
import { LatestVideo } from './views/LatestVideo'
import { PlayerProfile } from './views/squad/PlayerProfile'
import { TableView } from './views/TableView'

/*
 * Split from the default export so the shell sits INSIDE LangProvider — the
 * top bar's own language toggle reads the context it would otherwise be
 * rendered outside of.
 */
function Shell() {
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

export default function App() {
  return (
    <LangProvider>
      <Shell />
    </LangProvider>
  )
}
