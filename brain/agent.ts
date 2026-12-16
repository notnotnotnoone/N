import { briefBlock, closetLabelList, profileBlock } from './context.ts'
import { executeFixTool, executeTool, FIX_TOOL_SCHEMAS, TOOL_SCHEMAS, type ToolSchema } from './tools.ts'
import type { Brain, FixInput, FixResult, PromptSet, ThreadInput, ThreadResult, ToolExecution } from './types.ts'
import { getDraft, getItem, type AssistantPart, type ChatMessage } from '../vault/store.ts'

export interface ModelConfig {
  label: string
  baseUrl: string
  apiKey: string
  model: string
  headers?: Record<string, string>
  body?: Record<string, unknown>
}

interface WireToolCall {
  id: string
  name: string
  arguments: string
}

export interface WireMessage {
  role: 'system' | 'user' | 'assistant' | 'tool'
  content: string | unknown[] | null
  tool_calls?: { id: string; type: 'function'; function: { name: string; arguments: string } }[]
  tool_call_id?: string
}

export function dataUrl(buffer: Buffer, mime: string): string {
  return `data:${mime};base64,${buffer.toString('base64')}`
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

/** Collapse stored prose history into a clean wire transcript. */
export function asWireHistory(messages: ChatMessage[], allowRoles: ('user' | 'assistant')[] = ['user', 'assistant']): WireMessage[] {
  const out: WireMessage[] = []
  for (const m of messages) {
    if (!allowRoles.includes(m.role)) continue
    const text = typeof m.text === 'string' ? m.text.trim() : ''
    if (!text) continue
    const last = out[out.length - 1]
    if (last && last.role === m.role && typeof last.content === 'string') {
      last.content = `${last.content}\n\n${text}`
    } else {
      out.push({ role: m.role, content: text })
    }
  }
  return out
}

export function buildThreadRequest(prompts: PromptSet, input: ThreadInput): { system: string; messages: WireMessage[] } {
  const system = [
    prompts.narvis,
    prompts.dailyBrief,
    briefBlock(input.brief),
    profileBlock(input.profile, input.tasteNote),
    `Closet (short labels; use list_closet or get_item for the full notes):\n${closetLabelList(input.items)}`,
  ].join('\n\n')
  const messages = asWireHistory(input.messages)
  if (!messages.length) messages.push({ role: 'user', content: 'Start the Daily Brief.' })
  return { system, messages }
}

export function buildFixRequest(prompts: PromptSet, input: FixInput): { system: string; messages: WireMessage[] } {
  const item = input.item
  const fields = {
    label: item.label,
    category: item.category,
    color: item.color,
    colorName: item.colorName,
    spec: item.spec,
  }
  const system = [
    prompts.narvis,
    prompts.itemFix,
    `This piece is ${input.kind === 'items' ? 'an approved item in the Closet' : 'a draft in Intake'} (id: ${item.id}). Current fields:\n${JSON.stringify(fields, null, 2)}`,
    'The photos attached to the person\'s messages are the original photo and, if present, the cleaned photo. They are the truth.',
  ].join('\n\n')
  const history = asWireHistory(input.history, ['user', 'assistant'])
  const content: unknown[] = [{ type: 'text', text: input.message }]
  for (const img of input.images) {
    content.push({ type: 'image_url', image_url: { url: dataUrl(img.data, img.mime) } })
  }
  return { system, messages: [...history, { role: 'user', content }] }
}

async function streamCompletion(
  cfg: ModelConfig,
  messages: WireMessage[],
  tools: ToolSchema[],
  onDelta: (text: string) => void,
): Promise<{ content: string; toolCalls: WireToolCall[] }> {
  const res = await fetch(`${cfg.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.apiKey}`,
      'Content-Type': 'application/json',
      ...(cfg.headers ?? {}),
    },
    body: JSON.stringify({
      ...(cfg.body ?? {}),
      model: cfg.model,
      messages,
      tools,
      stream: true,
    }),
  })
  if (!res.ok) throw new Error(`${cfg.label} failed (${res.status}): ${await readError(res)}`)
  if (!res.body) throw new Error(`${cfg.label} returned no stream body.`)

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
    if (event.error) throw new Error(event.error.message || `${cfg.label} stream error`)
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

export interface RunAgentOptions {
  cfg: ModelConfig
  messages: WireMessage[]
  tools: ToolSchema[]
  execute: (name: string, args: Record<string, unknown>) => Promise<ToolExecution>
  onText: (delta: string, fresh: boolean) => void
  onToolStart: (name: string) => void
  onToolDone: (name: string, ok: boolean) => void
  onPart?: (part: AssistantPart) => void
  maxRounds?: number
}

/** One agentic turn: stream prose, run tool calls, keep going until the model answers plainly. */
export async function runAgent(opts: RunAgentOptions): Promise<{ text: string; parts: AssistantPart[]; tools: string[] }> {
  const messages = [...opts.messages]
  const parts: AssistantPart[] = []
  const toolsUsed: string[] = []

  for (let round = 0; round < (opts.maxRounds ?? 8); round++) {
    let roundStarted = false
    const { content, toolCalls } = await streamCompletion(opts.cfg, messages, opts.tools, (delta) => {
      if (!delta) return
      const fresh = !roundStarted
      if (fresh) {
        parts.push({ type: 'text', text: delta })
        roundStarted = true
      } else {
        const last = parts[parts.length - 1]
        if (last && last.type === 'text') last.text += delta
      }
      opts.onText(delta, fresh)
    })
    if (!toolCalls.length) break
    messages.push({
      role: 'assistant',
      content: content || null,
      tool_calls: toolCalls.map((c) => ({ id: c.id, type: 'function', function: { name: c.name, arguments: c.arguments } })),
    })
    for (const call of toolCalls) {
      let args: Record<string, unknown> = {}
      try {
        const parsed = JSON.parse(call.arguments || '{}')
        args = parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : {}
      } catch {
        args = {}
      }
      opts.onToolStart(call.name)
      toolsUsed.push(call.name)
      let exec: ToolExecution
      try {
        exec = await opts.execute(call.name, args)
      } catch (err) {
        exec = { ok: false, result: { error: (err as Error).message } }
      }
      opts.onToolDone(call.name, exec.ok)
      if (exec.part) {
        parts.push(exec.part)
        opts.onPart?.(exec.part)
      }
      messages.push({ role: 'tool', tool_call_id: call.id, content: JSON.stringify(exec.result) })
    }
  }

  return { ...finalizeParts(parts), tools: toolsUsed }
}

/** Trim prose parts, drop empties and fold adjacent text blocks into paragraphs. */
export function finalizeParts(parts: AssistantPart[]): { text: string; parts: AssistantPart[] } {
  const cleaned: AssistantPart[] = []
  for (const part of parts) {
    if (part.type !== 'text') {
      cleaned.push(part)
      continue
    }
    const text = part.text.trim()
    if (!text) continue
    const last = cleaned[cleaned.length - 1]
    if (last && last.type === 'text') last.text = `${last.text}\n\n${text}`
    else cleaned.push({ type: 'text', text })
  }
  const text = cleaned
    .filter((p): p is { type: 'text'; text: string } => p.type === 'text')
    .map((p) => p.text)
    .join('\n\n')
  return { text, parts: cleaned }
}

/** Shared thread/fixer methods for any OpenAI-compatible chat-completions provider. */
export function makeAgentMethods(
  prompts: PromptSet,
  cfgFor: (session: string) => ModelConfig,
): Pick<Brain, 'thread' | 'fixItem'> {
  return {
    async thread(input: ThreadInput): Promise<ThreadResult> {
      const req = buildThreadRequest(prompts, input)
      const cfg = cfgFor(`n-brief-${input.brief.date}`)
      const result = await runAgent({
        cfg,
        messages: [{ role: 'system', content: req.system }, ...req.messages],
        tools: TOOL_SCHEMAS,
        execute: (name, args) => executeTool(name, args, input.tools),
        onText: (delta, fresh) => input.onEvent({ type: 'text', text: delta, ...(fresh ? { fresh: true } : {}) }),
        onToolStart: (name) => input.onEvent({ type: 'tool', tool: name, status: 'start' }),
        onToolDone: (name) => input.onEvent({ type: 'tool', tool: name, status: 'done' }),
        onPart: (part) => input.onEvent({ type: 'part', part }),
      })
      return result
    },

    async fixItem(input: FixInput): Promise<FixResult> {
      const req = buildFixRequest(prompts, input)
      const cfg = cfgFor(`n-fix-${input.kind}-${input.id}`)
      let changed = false
      const result = await runAgent({
        cfg,
        messages: [{ role: 'system', content: req.system }, ...req.messages],
        tools: FIX_TOOL_SCHEMAS,
        execute: async (name, args) => {
          const exec = await executeFixTool(name, args, { kind: input.kind, id: input.id })
          if (exec.ok) changed = true
          return exec
        },
        onText: (delta) => input.onEvent({ type: 'text', text: delta }),
        onToolStart: (name) => input.onEvent({ type: 'tool', tool: name, status: 'start' }),
        onToolDone: (name) => input.onEvent({ type: 'tool', tool: name, status: 'done' }),
      })
      let item = null
      if (changed) item = input.kind === 'items' ? await getItem(input.id) : await getDraft(input.id)
      return { text: result.text, tools: result.tools, item }
    },
  }
}
