import { createContext, useContext, type Dispatch, type SetStateAction } from 'react'
import type { Item } from '../mock/closet'
import type { Profile } from '../mock/profile'

export type View = 'room' | 'brief' | 'intake' | 'profile'

/** In-memory only. The real vault arrives in Spike 1. */
export interface Store {
  items: Item[]
  setItems: Dispatch<SetStateAction<Item[]>>
  tasteNote: string[]
  setTasteNote: Dispatch<SetStateAction<string[]>>
  profile: Profile
  setProfile: Dispatch<SetStateAction<Profile>>
  /** Item ids of the outfit chosen for today. */
  today: { title: string; items: string[] } | null
  setToday: Dispatch<SetStateAction<Store['today']>>
  openItem: (id: string) => void
  go: (view: View) => void
}

export const StoreContext = createContext<Store | null>(null)

export function useStore() {
  const store = useContext(StoreContext)
  if (!store) throw new Error('StoreContext missing')
  return store
}
