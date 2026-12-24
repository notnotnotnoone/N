export type Category = 'Tops' | 'Outerwear' | 'Bottoms' | 'Shoes' | 'Extras'
export const CATEGORIES: Category[] = ['Tops', 'Outerwear', 'Bottoms', 'Shoes', 'Extras']

export interface Spec {
  fit: string
  fabric: string
  color: string
  vibe: string
}

export interface Item {
  id: string
  label: string
  category: Category
  color: string
  colorName: string
  spec: Spec
  createdAt: string
  photos: { raw: string; cleaned?: string }
}

export type DraftStatus = 'processing' | 'ready' | 'error' | 'not_clothing'

export interface Draft extends Item {
  status: DraftStatus
  error?: string
  originalName?: string
  split?: { group: string; index: number; total: number }
}

export interface Direction {
  id: string
  title: string
  line: string
  picked?: boolean
}

export interface Outfit {
  id: string
  title: string
  items: string[]
}

export type AssistantPart =
  | { type: 'text'; text: string }
  | { type: 'directions'; directionIds: string[] }
  | { type: 'outfit'; outfitId: string }

export interface TokenUsage {
  promptTokens?: number
  completionTokens?: number
  totalTokens?: number
  reasoningTokens?: number
}

export interface ToolCallDetail {
  name: string
  args?: unknown
  result?: unknown
}

export interface TurnMeta {
  driver?: string
  model?: string
  durationMs?: number
  ttftMs?: number
  usage?: TokenUsage
  reasoning?: string
  toolCalls?: ToolCallDetail[]
}

export interface ErrorDetails {
  driver?: string
  model?: string
  status?: number
  raw?: string
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  text: string
  parts?: AssistantPart[]
  tools?: string[]
}

export interface Brief {
  date: string
  context: string
  directions: Direction[]
  outfits: Outfit[]
  chosenOutfitId?: string | null
}

export interface Chat {
  date: string
  messages: ChatMessage[]
}

export interface Profile {
  build: string
  contexts: string[]
  antiGoals: string[]
}

export interface AppState {
  items: Item[]
  drafts: Draft[]
  brief: Brief | null
  chat: Chat
  profile: Profile
  tasteNote: string
  today: string
}

export function partsOf(message: ChatMessage): AssistantPart[] {
  return message.parts ?? (message.text ? [{ type: 'text', text: message.text }] : [])
}

export function mediaUrl(kind: 'items' | 'intake', id: string, file: string): string {
  return `/api/media/${kind}/${id}/${encodeURIComponent(file)}`
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, init)
  const body = await res.json().catch(() => null)
  if (!res.ok) throw new Error(body?.error || `Request failed (${res.status})`)
  return body as T
}
