import type { AssistantPart, Brief, ChatMessage, Draft, Item, ItemDescription, Profile } from '../vault/store.ts'

export interface PromptSet {
  narvis: string
  dailyBrief: string
  itemFix: string
  itemDescription: string
  itemDetect: string
  imageCleanup: string
}

/** A rectangle on the original photo, as 0..1 fractions of width/height. */
export interface Box {
  x0: number
  y0: number
  x1: number
  y1: number
}

export type DetectResult =
  | { notGarment: true; reason: string }
  | { notGarment?: false; boxes: Box[] }

export interface ToolContext {
  items: Item[]
  brief: Brief
  saveBrief?: (brief: Brief) => Promise<void>
  onBrief?: (brief: Brief) => void
}

export interface ToolExecution {
  ok: boolean
  result: unknown
  /** A block to place in the assistant message right where the tool ran. */
  part?: AssistantPart
}

export type ChatStreamEvent =
  | { type: 'text'; text: string; fresh?: boolean }
  | { type: 'tool'; tool: string; status: 'start' | 'done' }
  | { type: 'part'; part: AssistantPart }
  | { type: 'brief'; brief: Brief }
  | { type: 'done'; chat?: unknown; brief?: Brief; assistant?: unknown; item?: unknown; error?: string }
  | { type: 'error'; error: string }

export interface ThreadInput {
  messages: ChatMessage[]
  brief: Brief
  items: Item[]
  profile: Profile
  tasteNote: string
  tools: ToolContext
  onEvent: (event: ChatStreamEvent) => void
}

export interface ThreadResult {
  text: string
  parts: AssistantPart[]
  tools: string[]
}

export interface FixInput {
  kind: 'items' | 'intake'
  id: string
  item: Item | Draft
  images: { mime: string; data: Buffer }[]
  history: ChatMessage[]
  message: string
  onEvent: (event: ChatStreamEvent) => void
}

export interface FixResult {
  text: string
  tools: string[]
  item: Item | Draft | null
}

export interface Brain {
  driver: 'openrouter' | 'opencode' | 'subscription'
  thread(input: ThreadInput): Promise<ThreadResult>
  fixItem(input: FixInput): Promise<FixResult>
  describeItem(input: { raw: Buffer; rawMime: string; cleaned?: Buffer; cleanedMime?: string }): Promise<ItemDescription>
  detectItems(input: { raw: Buffer; rawMime: string }): Promise<DetectResult>
  cleanupImage(input: { raw: Buffer; rawMime: string }): Promise<{ buffer: Buffer; mime: string }>
}
