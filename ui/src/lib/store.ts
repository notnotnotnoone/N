import { createContext, useContext, type Dispatch, type SetStateAction } from 'react'
import type { Brief, ChatMessage, Draft, Item, Profile } from './types'

export type View = 'room' | 'brief' | 'intake' | 'profile'

/** Real vault-backed state. No mock data on the real path. */
export interface Store {
  ready: boolean
  error: string | null
  items: Item[]
  drafts: Draft[]
  brief: Brief | null
  chat: ChatMessage[]
  profile: Profile
  tasteNote: string
  /** True once today's Daily Brief has been entered in this session. */
  briefLive: boolean
  setBriefLive: (live: boolean) => void
  setBrief: Dispatch<SetStateAction<Brief | null>>
  setChat: Dispatch<SetStateAction<ChatMessage[]>>
  refresh: () => Promise<void>
  openItem: (id: string) => void
  go: (view: View) => void
}

export const StoreContext = createContext<Store | null>(null)

export function useStore() {
  const store = useContext(StoreContext)
  if (!store) throw new Error('StoreContext missing')
  return store
}
