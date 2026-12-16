import { useCallback, useEffect, useState } from 'react'
import { LayoutGroup, MotionConfig, motion } from 'motion/react'
import { StoreContext, type Store, type View } from './lib/store'
import { Landscape } from './fog/Landscape'
import { Contour } from './components/Contour'
import { WEATHER } from './mock/narvis'
import { CLOSET } from './mock/closet'
import { PROFILE, TASTE_NOTE } from './mock/profile'
import { ItemDetailSheet } from './components/ItemDetailSheet'
import { QuietRoom } from './screens/QuietRoom'
import { DailyBrief } from './screens/DailyBrief'
import { IntakeScreen } from './screens/IntakeScreen'
import { ProfileScreen } from './screens/ProfileScreen'

const SCREENS: { view: View; name: string; Screen: () => React.JSX.Element }[] = [
  { view: 'room', name: 'Quiet Room', Screen: QuietRoom },
  { view: 'brief', name: 'Daily Brief', Screen: DailyBrief },
  { view: 'intake', name: 'Intake', Screen: IntakeScreen },
  { view: 'profile', name: 'Profile', Screen: ProfileScreen },
]

const viewFromHash = (): View => SCREENS.find((s) => `#/${s.view}` === window.location.hash)?.view ?? 'room'

export function App() {
  const [view, setView] = useState<View>(viewFromHash)
  // Screens stay mounted once visited, so a half-built brief survives a detour.
  const [visited, setVisited] = useState<View[]>(() => [viewFromHash()])
  const [items, setItems] = useState(CLOSET)
  const [tasteNote, setTasteNote] = useState(TASTE_NOTE)
  const [profile, setProfile] = useState(PROFILE)
  const [today, setToday] = useState<Store['today']>(null)
  const [openId, setOpenId] = useState<string | null>(null)
  const [greeting, setGreeting] = useState(true)
  const [rainy, setRainy] = useState(false)

  useEffect(() => {
    const onHash = () => {
      const next = viewFromHash()
      setView(next)
      setVisited((v) => (v.includes(next) ? v : [...v, next]))
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const go = useCallback((next: View) => {
    window.location.hash = `/${next}`
  }, [])

  const store: Store = {
    items,
    setItems,
    tasteNote,
    setTasteNote,
    profile,
    setProfile,
    today,
    setToday,
    openItem: setOpenId,
    go,
    setGreeting,
    rainy,
    setRainy,
  }

  return (
    <MotionConfig reducedMotion="user">
      <StoreContext.Provider value={store}>
        <Landscape
          painted={view === 'brief' && greeting}
          column={view === 'room' || view === 'profile' || (view === 'brief' && !greeting)}
          rain={rainy}
        />

        <header className="mx-auto flex h-16 max-w-[1360px] items-center justify-between px-8">
          <p className="voice text-[17px] leading-none tracking-[-0.005em] text-ink-primary/80 italic">Monday, 14 December. {WEATHER.replace(' · ', ', ')}.</p>
          <nav className="flex gap-1">
            <LayoutGroup>
              {SCREENS.map((s) => (
                <a
                  key={s.view}
                  href={`#/${s.view}`}
                  aria-current={view === s.view ? 'page' : undefined}
                  className={`relative px-3.5 py-2 text-[13.5px] transition-colors duration-150 ${view === s.view ? 'font-medium text-ink-slate' :'text-ink-primary/75 hover:text-ink-primary'}`}
                >
                  {s.name}
                  {view === s.view && (
                    <motion.span
                      layoutId="nav-mark"
                      transition={{ type: 'spring', duration: 0.3, bounce: 0 }}
                      className="absolute right-2 -bottom-0.5 left-2"
                    >
                      <Contour lines={2} seed={1} />
                    </motion.span>
                  )}
                </a>
              ))}
            </LayoutGroup>
          </nav>
        </header>

        <main>
          {SCREENS.filter((s) => visited.includes(s.view)).map(({ view: v, Screen }) => (
            <div key={v} hidden={view !== v}>
              <Screen />
            </div>
          ))}
        </main>

        <ItemDetailSheet item={items.find((i) => i.id === openId)} onClose={() => setOpenId(null)} />
      </StoreContext.Provider>
    </MotionConfig>
  )
}

export default App
