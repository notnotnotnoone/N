import type { Brief, ChatMessage, Direction, Item, ItemDescription, Outfit, Profile } from '../vault/store.ts'

export interface PromptSet {
  narvis: string
  directions: string
  outfits: string
  freeformCat: string
  itemDescription: string
  imageCleanup: string
}

export interface ToolContext {
  items: Item[]
  brief: Brief | null
  saveBrief?: (brief: Brief) => Promise<void>
  onBrief?: (brief: Brief) => void
}

export interface ToolImage {
  mime: string
  base64: string
}

export interface ToolExecution {
  ok: boolean
  result: unknown
  image?: ToolImage
}

export interface ChatStreamEvent {
  type: 'text' | 'tool' | 'brief_updated' | 'done'
  text?: string
  tool?: string
  brief?: Brief
}

export interface DirectionsInput {
  context: string
  profile: Profile
  tasteNote: string
  items: Item[]
  previous?: Direction[]
}

export interface OutfitInput {
  direction: Direction
  context: string
  profile: Profile
  tasteNote: string
  items: Item[]
}

export interface Brain {
  driver: 'openrouter' | 'subscription'
  generateDirections(input: DirectionsInput): Promise<{ greeting: string; directions: Direction[] }>
  generateOutfit(input: OutfitInput): Promise<Outfit>
  chat(input: {
    messages: ChatMessage[]
    brief: Brief | null
    items: Item[]
    profile: Profile
    tasteNote: string
    tools: ToolContext
    onEvent: (event: ChatStreamEvent) => void
  }): Promise<string>
  describeItem(input: { raw: Buffer; rawMime: string; cleaned: Buffer; cleanedMime: string }): Promise<ItemDescription>
  cleanupImage(input: { raw: Buffer; rawMime: string }): Promise<{ buffer: Buffer; mime: string }>
}
