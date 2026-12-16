import { useCallback, useEffect, useRef, useState } from 'react'
import { LayoutGroup, MotionConfig, motion } from 'motion/react'
import { StoreContext, type Store, type View } from './lib/store'
import { Landscape } from './fog/Landscape'
import { Contour } from './components/Contour'
import { ItemDetailSheet } from './components/ItemDetailSheet'
import { QuietRoom } from './screens/QuietRoom'
import { DailyBrief } from './screens/DailyBrief'
import { IntakeScreen } from './screens/IntakeScreen'
import { ProfileScreen } from './screens/ProfileScreen'
import { api, type AppState, type Brief, type ChatMessage, type Profile } from './lib/types'

const SCREENS: { view: View; name: string; Screen: () => React.JSX.Element }[] = [
  { view: 'room', name: 'Quiet Room', Screen: QuietRoom },
  { view: 'brief', name: 'Daily Brief', Screen: DailyBrief },
  { view: 'intake', name: 'Intake', Screen: IntakeScreen },
  { view: 'profile', name: 'Profile', Screen: ProfileScreen },
]

const viewFromHash = (): View => SCREENS.find((s) => `#/${s.view}` === window.location.hash)?.view ?? 'room'

const EMPTY_PROFILE: Profile = { build: '', contexts: [], antiGoals: [] }

function todayLabel(): string {
  return new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
}

export function App() {
  const [view, setView] = useState<View>(viewFromHash)
  // Screens stay mounted once visited, so a half-built brief survives a detour.
  const [visited, setVisited] = useState<View[]>(() => [viewFromHash()])
  const [ready, setReady] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [items, setItems] = useState<AppState['items']>([])
  const [drafts, setDrafts] = useState<AppState['drafts']>([])
  const [brief, setBrief] = useState<Brief | null>(null)
  const [chat, setChat] = useState<ChatMessage[]>([])
  const [profile, setProfile] = useState<Profile>(EMPTY_PROFILE)
  const [tasteNote, setTasteNote] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)
  const [briefLive, setBriefLive] = useState(false)
  const poll = useRef<number | null>(null)

  const applyState = useCallback((state: AppState) => {
    setItems(state.items)
    setDrafts(state.drafts)
    setBrief(state.brief)
    setChat(state.chat.messages)
    setProfile(state.profile)
    setTasteNote(state.tasteNote)
  }, [])

  const refresh = useCallback(async () => {
    try {
      const state = await api<AppState>('/api/state')
      applyState(state)
      setLoadError(null)
    } catch (err) {
      setLoadError((err as Error).message)
    }
  }, [applyState])

  useEffect(() => {
    let cancelled = false
    api<AppState>('/api/state')
      .then((state) => {
        if (cancelled) return
        applyState(state)
        setReady(true)
      })
      .catch((err) => {
        if (cancelled) return
        setLoadError((err as Error).message)
        setReady(true)
      })
    return () => {
      cancelled = true
    }
  }, [applyState])

  // Poll lightly while drafts are processing so their photos and notes condense in.
  useEffect(() => {
    if (poll.current) {
      window.clearInterval(poll.current)
      poll.current = null
    }
    if (!drafts.some((d) => d.status === 'processing')) return
    poll.current = window.setInterval(() => {
      void refresh()
    }, 1500)
    return () => {
      if (poll.current) window.clearInterval(poll.current)
    }
  }, [drafts, refresh])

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
    ready,
    error: loadError,
    items,
    drafts,
    brief,
    chat,
    profile,
    tasteNote,
    briefLive,
    setBriefLive,
    setBrief,
    setChat,
    refresh,
    openItem: setOpenId,
    go,
  }

  const live = briefLive || chat.length > 0

  return (
    <MotionConfig reducedMotion="user">
      <StoreContext.Provider value={store}>
        <Landscape
          painted={view === 'brief' && !live}
          column={view === 'room' || view === 'profile' || (view === 'brief' && live)}
        />

        <header className="mx-auto flex h-16 max-w-[1360px] items-center justify-between px-8">
          <p className="voice text-[16px] text-ink-primary/75 italic">{todayLabel()}.</p>
          <nav className="flex gap-1">
            <LayoutGroup>
              {SCREENS.map((s) => (
                <a
                  key={s.view}
                  href={`#/${s.view}`}
                  aria-current={view === s.view ? 'page' : undefined}
                  className={`relative px-3 py-2 text-[13px] ${view === s.view ? 'font-medium text-ink-slate' : 'text-ink-primary/80 hover:text-ink-primary'}`}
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
          {loadError && (
            <div role="alert" className="mx-auto mb-4 flex max-w-[1360px] items-center justify-between gap-4 px-8 text-[13px] text-[#8c3f32]">
              <span>Could not reach the local vault: {loadError}</span>
              <button type="button" onClick={() => void refresh()} className="btn-line">
                Try again
              </button>
            </div>
          )}
          {!ready ? (
            <div className="grid min-h-[50vh] place-items-center">
              <p className="voice text-[18px] text-ink-muted italic">Opening the room.</p>
            </div>
          ) : (
            SCREENS.filter((s) => visited.includes(s.view)).map(({ view: v, Screen }) => (
              <div key={v} hidden={view !== v}>
                <Screen />
              </div>
            ))
          )}
        </main>

        <ItemDetailSheet item={items.find((i) => i.id === openId)} onClose={() => setOpenId(null)} />
      </StoreContext.Provider>
    </MotionConfig>
  )
}

export default App
