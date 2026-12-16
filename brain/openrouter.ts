import { randomUUID } from 'node:crypto'
import { CATEGORIES, today, type Category, type Direction, type Item, type ItemDescription, type Outfit } from '../vault/store.ts'
import { briefBlock, closetLabelList, closetVividList, directionsList, profileBlock } from './context.ts'
import { executeTool, TOOL_SCHEMAS, toolResultContent, type OpenRouterTool } from './tools.ts'
import type { Brain, ChatStreamEvent, DirectionsInput, OutfitInput, PromptSet, ToolContext } from './types.ts'

const API = 'https://openrouter.ai/api/v1'

interface WireMessage {
  role: 'system' | 'user' | 'assistant' | 'tool'
  content: string | unknown[] | null
  tool_calls?: { id: string; type: 'function'; function: { name: string; arguments: string } }[]
  tool_call_id?: string
}

interface WireToolCall {
  id: string
  name: string
  arguments: string
}

function apiKey(): string {
  const key = process.env.OPENROUTER_API_KEY
  if (!key) throw new Error('OPENROUTER_API_KEY is missing from .env.')
  return key
}

function textModel(): string {
  return process.env.OPENROUTER_TEXT_MODEL || 'google/gemini-2.5-flash-lite'
}

function visionModel(): string {
  return process.env.OPENROUTER_VISION_MODEL || 'google/gemini-2.5-flash-lite'
}

function imageModel(): string {
  return process.env.OPENROUTER_IMAGE_MODEL || 'google/gemini-3.1-flash-lite-image'
}

function dataUrl(buffer: Buffer, mime: string): string {
  return `data:${mime};base64,${buffer.toString('base64')}`
}

function newId(prefix: string): string {
  return `${prefix}-${randomUUID().slice(0, 8)}`
}

async function readError(res: Response): Promise<string> {
  const raw = await res.text().catch(() => '')
  try {
    const body = JSON.parse(raw)
    return body?.error?.message || raw || `HTTP ${res.status}`
  } catch {
    return raw || `HTTP ${res.status}`
  }
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey()}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'http://localhost',
      'X-Title': 'N',
    },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`OpenRouter failed (${res.status}): ${await readError(res)}`)
  return (await res.json()) as T
}

function extractJson(text: string): unknown {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
  try {
    return JSON.parse(cleaned)
  } catch {
    const start = cleaned.indexOf('{')
    const end = cleaned.lastIndexOf('}')
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1))
      } catch {
        // fall through to the readable error
      }
    }
    throw new Error(`The model did not return valid JSON: ${cleaned.slice(0, 180).replace(/\s+/g, ' ')}`)
  }
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback
}

async function complete(body: Record<string, unknown>): Promise<{ content: string; toolCalls: WireToolCall[] }> {
  const result = await postJson<{
    choices?: { message?: { content?: string | null; tool_calls?: { id: string; function: { name: string; arguments: string } }[] } }[]
  }>('/chat/completions', { ...body, stream: false })
  const message = result.choices?.[0]?.message
  const content = typeof message?.content === 'string' ? message.content : ''
  const toolCalls = (message?.tool_calls ?? []).map((c) => ({
    id: c.id,
    name: c.function.name,
    arguments: c.function.arguments ?? '{}',
  }))
  return { content, toolCalls }
}

async function streamComplete(
  body: Record<string, unknown>,
  onDelta: (text: string) => void,
): Promise<{ content: string; toolCalls: WireToolCall[] }> {
  const res = await fetch(`${API}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey()}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'http://localhost',
      'X-Title': 'N',
    },
    body: JSON.stringify({ ...body, stream: true }),
  })
  if (!res.ok) throw new Error(`OpenRouter failed (${res.status}): ${await readError(res)}`)
  if (!res.body) throw new Error('OpenRouter returned no stream body.')

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let content = ''
  const calls = new Map<number, { id: string; name: string; arguments: string }>()

  const handleData = (payload: string) => {
    if (payload === '[DONE]') return
    let event: any
    try {
      event = JSON.parse(payload)
    } catch {
      return
    }
    if (event.error) throw new Error(event.error.message || 'OpenRouter stream error')
    const delta = event.choices?.[0]?.delta
    if (!delta) return
    if (typeof delta.content === 'string' && delta.content) {
      content += delta.content
      onDelta(delta.content)
    }
    if (Array.isArray(delta.tool_calls)) {
      for (const tc of delta.tool_calls) {
        const index = typeof tc.index === 'number' ? tc.index : 0
        const current = calls.get(index) ?? { id: '', name: '', arguments: '' }
        if (tc.id) current.id = tc.id
        if (tc.function?.name) current.name += tc.function.name
        if (tc.function?.arguments) current.arguments += tc.function.arguments
        calls.set(index, current)
      }
    }
  }

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split(/\r?\n/)
    buffer = lines.pop() ?? ''
    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed.startsWith('data:')) continue
      handleData(trimmed.slice(5).trim())
    }
  }
  if (buffer.trim().startsWith('data:')) handleData(buffer.trim().slice(5).trim())

  return {
    content,
    toolCalls: [...calls.entries()]
      .sort(([a], [b]) => a - b)
      .map(([, c], i) => ({ id: c.id || `call_${i}`, name: c.name, arguments: c.arguments || '{}' }))
      .filter((c) => c.name),
  }
}

async function withTools(
  body: Record<string, unknown>,
  tools: OpenRouterTool[],
  ctx: ToolContext,
  onTool?: (name: string) => void,
): Promise<{ content: string; toolTrace: { name: string; args: unknown; result: unknown }[] }> {
  const messages = [...((body.messages as WireMessage[]) ?? [])]
  const trace: { name: string; args: unknown; result: unknown }[] = []
  for (let round = 0; round < 3; round++) {
    const { content, toolCalls } = await complete({ ...body, messages, tools })
    if (!toolCalls.length) return { content, toolTrace: trace }
    messages.push({
      role: 'assistant',
      content: content || null,
      tool_calls: toolCalls.map((c) => ({ id: c.id, type: 'function', function: { name: c.name, arguments: c.arguments } })),
    })
    for (const call of toolCalls) {
      let args: unknown = {}
      try {
        args = JSON.parse(call.arguments || '{}')
      } catch {
        args = {}
      }
      onTool?.(call.name)
      const exec = await executeTool(call.name, args, ctx)
      trace.push({ name: call.name, args, result: exec.result })
      messages.push({ role: 'tool', tool_call_id: call.id, content: toolResultContent(exec) })
    }
  }
  // One final call without tools to force the plain answer out.
  messages.push({ role: 'user', content: 'Now return only the JSON object requested above.' })
  const { content } = await complete({ ...body, messages })
  return { content, toolTrace: trace }
}

function normalizeDirections(parsed: unknown): { greeting: string; directions: Direction[] } {
  const obj = (parsed ?? {}) as Record<string, unknown>
  const greeting = asString(obj.greeting, 'Good morning.')
  const raw = Array.isArray(obj.directions) ? obj.directions : []
  const directions = raw
    .map((d) => {
      const r = (d ?? {}) as Record<string, unknown>
      const title = asString(r.title)
      const line = asString(r.line)
      return title && line ? { id: newId('dir'), title, line } : null
    })
    .filter((d): d is Direction => !!d)
  if (!directions.length) throw new Error('Narvis returned no usable style directions.')
  return { greeting, directions: directions.slice(0, 5) }
}

function normalizeDescription(parsed: unknown): ItemDescription {
  const obj = (parsed ?? {}) as Record<string, unknown>
  const spec = (obj.spec ?? {}) as Record<string, unknown>
  const category = CATEGORIES.includes(obj.category as Category) ? (obj.category as Category) : 'Extras'
  const rawColor = asString(obj.color, '#b9b0a8')
  const color = /^#[0-9a-fA-F]{6}$/.test(rawColor) ? rawColor.toLowerCase() : '#b9b0a8'
  return {
    label: asString(obj.label, 'Untitled piece'),
    category,
    color,
    colorName: asString(obj.colorName, 'Unclassified'),
    spec: {
      fit: asString(spec.fit, 'Not clear from the photo.'),
      fabric: asString(spec.fabric, 'Not clear from the photo.'),
      color: asString(spec.color, 'Not clear from the photo.'),
      vibe: asString(spec.vibe, 'Not clear from the photo.'),
    },
  }
}

export function makeOpenRouterBrain(prompts: PromptSet): Brain {
  return {
    driver: 'openrouter',

    async generateDirections(input: DirectionsInput) {
      const system = `${prompts.narvis}\n\n${prompts.directions}\n\nRespond with only a JSON object in this exact shape:\n{"greeting":"one or two short sentences","directions":[{"title":"short name","line":"one concrete line"}, ... five directions]}`
      const user = `Today: ${today()}\n\nThe person's context for today:\n${input.context.trim() || '(nothing extra typed)'}\n\nCloset (short labels):\n${closetLabelList(input.items)}\n\n${profileBlock(input.profile, input.tasteNote)}${
        input.previous?.length ? `\n\nDirections already on screen (do not repeat them):\n${directionsList(input.previous)}` : ''
      }`
      let lastError: Error | null = null
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const { content } = await complete({
            model: textModel(),
            messages: [
              { role: 'system', content: system },
              { role: 'user', content: user },
            ],
          })
          return normalizeDirections(extractJson(content))
        } catch (err) {
          lastError = err as Error
        }
      }
      throw lastError ?? new Error('Could not build style directions.')
    },

    async generateOutfit(input: OutfitInput): Promise<Outfit> {
      const system = `${prompts.narvis}\n\n${prompts.outfits}\n\nYou can use get_item to read the vivid notes of promising pieces. Respond with only a JSON object in this exact shape:\n{"items":["item-id", ...],"note":"short honest note on why this outfit works today"}`
      const user = `Today: ${today()}\n\nStyle direction:\nTitle: ${input.direction.title}\nLine: ${input.direction.line}\n\nThe person's context for today:\n${input.context.trim() || '(nothing extra typed)'}\n\n${profileBlock(input.profile, input.tasteNote)}\n\nCloset (short labels):\n${closetLabelList(input.items)}`
      const ctx: ToolContext = { items: input.items, brief: null }
      const inspectTools = TOOL_SCHEMAS.filter((t) => ['list_closet', 'get_item'].includes(t.function.name))
      let lastError: Error | null = null
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const { content } = await withTools(
            {
              model: textModel(),
              messages: [
                { role: 'system', content: system },
                { role: 'user', content: user },
              ],
            },
            inspectTools,
            ctx,
          )
          let parsed: unknown
          try {
            parsed = extractJson(content)
          } catch {
            const plain = content.trim()
            throw new Error(plain && !plain.startsWith('{') ? plain : 'The outfit reply was not valid JSON.')
          }
          const obj = parsed as Record<string, unknown>
          const rawIds = Array.isArray(obj.items) ? obj.items : []
          const valid = new Set(input.items.map((i) => i.id))
          const ids = [...new Set(rawIds.map((x) => String(x)))].filter((id) => valid.has(id))
          const note = asString(obj.note)
          if (!ids.length || !note) throw new Error('The outfit was missing real Closet items or a note.')
          return { id: newId('outfit'), title: input.direction.title, items: ids, note }
        } catch (err) {
          lastError = err as Error
        }
      }
      throw lastError ?? new Error('Could not build the outfit.')
    },

    async chat(input): Promise<string> {
      const system = `${prompts.narvis}\n\n${prompts.freeformCat}\n\nCloset (short labels):\n${closetLabelList(input.items)}\n\n${briefBlock(input.brief)}\n\n${profileBlock(input.profile, input.tasteNote)}`
      const messages: WireMessage[] = [
        { role: 'system', content: system },
        ...input.messages.filter((m) => m.role === 'user' || m.role === 'assistant').map((m) => ({ role: m.role, content: m.text })),
      ]
      const ctx: ToolContext = {
        items: input.items,
        brief: input.brief,
        saveBrief: input.tools.saveBrief,
        onBrief: (brief) => {
          input.tools.onBrief?.(brief)
          input.onEvent({ type: 'brief_updated', brief })
        },
      }
      let spoken = ''
      for (let round = 0; round < 5; round++) {
        const { content, toolCalls } = await streamComplete(
          {
            model: textModel(),
            messages,
            tools: TOOL_SCHEMAS,
          },
          (delta) => input.onEvent({ type: 'text', text: delta }),
        )
        spoken += content
        if (!toolCalls.length) return spoken.trim()
        messages.push({
          role: 'assistant',
          content: content || null,
          tool_calls: toolCalls.map((c) => ({ id: c.id, type: 'function', function: { name: c.name, arguments: c.arguments } })),
        })
        for (const call of toolCalls) {
          let args: unknown = {}
          try {
            args = JSON.parse(call.arguments || '{}')
          } catch {
            args = {}
          }
          input.onEvent({ type: 'tool', tool: call.name })
          const exec = await executeTool(call.name, args, ctx)
          messages.push({ role: 'tool', tool_call_id: call.id, content: toolResultContent(exec) })
        }
      }
      return spoken.trim()
    },

    async describeItem(input): Promise<ItemDescription> {
      const result = await complete({
        model: visionModel(),
        messages: [
          { role: 'system', content: prompts.itemDescription },
          {
            role: 'user',
            content: [
              { type: 'text', text: 'Original photo:' },
              { type: 'image_url', image_url: { url: dataUrl(input.raw, input.rawMime) } },
              { type: 'text', text: 'Cleaned photo:' },
              { type: 'image_url', image_url: { url: dataUrl(input.cleaned, input.cleanedMime) } },
              {
                type: 'text',
                text: `Return only JSON in this exact shape:\n{"label":"short scannable phrase","category":"Tops|Outerwear|Bottoms|Shoes|Extras","color":"#rrggbb","colorName":"plain color name","spec":{"fit":"...","fabric":"...","color":"...","vibe":"..."}}`,
              },
            ],
          },
        ],
      })
      return normalizeDescription(extractJson(result.content))
    },

    async cleanupImage(input) {
      const result = await postJson<{
        data?: { b64_json?: string; url?: string; media_type?: string }[]
      }>('/images', {
        model: imageModel(),
        prompt: prompts.imageCleanup,
        input_references: [{ type: 'image_url', image_url: { url: dataUrl(input.raw, input.rawMime) } }],
        response_format: 'b64_json',
      })
      const image = result.data?.[0]
      if (!image) throw new Error('OpenRouter returned no cleaned image.')
      const mime = image.media_type || 'image/png'
      if (image.b64_json) return { buffer: Buffer.from(image.b64_json, 'base64'), mime }
      if (image.url) {
        const res = await fetch(image.url)
        if (!res.ok) throw new Error(`Could not download cleaned image (${res.status}).`)
        return { buffer: Buffer.from(await res.arrayBuffer()), mime }
      }
      throw new Error('OpenRouter returned an image without data.')
    },
  }
}
