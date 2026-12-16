import fsp from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { runAcpTurn } from './acp.ts'
import { runClaudeTurn } from './claude.ts'
import { resolveCli } from './bin.ts'
import { bridgeUrl, registerBridge } from './bridge.ts'
import { buildFixRequest, buildThreadRequest, finalizeParts, type WireMessage } from './agent.ts'
import { executeFixTool, executeTool, FIX_TOOL_SCHEMAS, TOOL_SCHEMAS, type ToolSchema } from './tools.ts'
import { makeOpenRouterBrain } from './openrouter.ts'
import { getDraft, getItem, type AssistantPart } from '../vault/store.ts'
import type { Brain, ChatStreamEvent, FixInput, FixResult, PromptSet, ThreadInput, ThreadResult, ToolCallDetail, ToolExecution } from './types.ts'

/**
 * Subscription driver — drives Claude Code, Antigravity (`agy`) or OpenCode
 * on the account the person already signed into. Selected with HARNESS in .env.
 *
 * Each turn runs in a fresh, isolated harness session: Claude via print-mode
 * stream-json, Antigravity/OpenCode via their native ACP stdio servers. N's
 * tools reach the harness through a stdio MCP helper (`scripts/n-mcp.mjs`)
 * that calls back into the active turn's bridge. Image cleanup and item
 * vision description stay on OpenRouter.
 */

const HERE = path.dirname(fileURLToPath(import.meta.url))
const MCP_SCRIPT = path.resolve(HERE, '..', 'scripts', 'n-mcp.mjs')

type Harness = 'claude' | 'antigravity' | 'opencode'

function harnessName(): Harness {
  const raw = (process.env.HARNESS || 'opencode').toLowerCase()
  if (raw === 'claude') return 'claude'
  if (raw === 'antigravity' || raw === 'agy') return 'antigravity'
  if (raw === 'opencode') return 'opencode'
  throw new Error(`Unsupported HARNESS "${raw}". Use claude, antigravity or opencode.`)
}

export function subscriptionModelLabel(): string {
  return `subscription:${harnessName()}`
}

function transcriptLines(messages: WireMessage[]): string {
  return messages
    .map((m) => {
      const text = typeof m.content === 'string' ? m.content : ''
      return `${m.role === 'user' ? 'The person' : 'Narvis'}: ${text}`
    })
    .join('\n\n')
}

function threadPrompt(prompts: PromptSet, input: ThreadInput): { system: string; promptText: string } {
  const req = buildThreadRequest(prompts, input)
  return {
    system: req.system,
    promptText: `Conversation so far (you are Narvis; reply to the person’s latest message in character, using your tools when they help):\n\n${transcriptLines(req.messages)}`,
  }
}

function fixPrompt(prompts: PromptSet, input: FixInput): { system: string; promptText: string } {
  const req = buildFixRequest(prompts, input)
  const prior = req.messages.slice(0, -1)
  const last = req.messages[req.messages.length - 1]
  let currentText = input.message
  if (last && Array.isArray(last.content)) {
    const textBlock = last.content.find(
      (block): block is { type: string; text: string } =>
        !!block && typeof block === 'object' && (block as { type?: string }).type === 'text' && typeof (block as { text?: string }).text === 'string',
    )
    if (textBlock) currentText = textBlock.text
  }
  const parts: string[] = []
  if (prior.length) parts.push(`Conversation so far:\n\n${transcriptLines(prior)}`)
  parts.push(`The person just said:\n\n${currentText}`)
  return { system: req.system, promptText: parts.join('\n\n') }
}

interface HarnessTurnOptions {
  harness: Harness
  systemText: string
  promptText: string
  images?: { mime: string; data: Buffer }[]
  toolSchemas: ToolSchema[]
  execute: (name: string, args: Record<string, unknown>) => Promise<ToolExecution>
  onEvent: (event: ChatStreamEvent) => void
}

async function runHarnessTurn(opts: HarnessTurnOptions): Promise<ThreadResult> {
  const parts: AssistantPart[] = []
  let openText: { type: 'text'; text: string } | null = null
  const toolsUsed: string[] = []
  const toolCallsOut: ToolCallDetail[] = []

  const onAgentText = (delta: string) => {
    if (!delta) return
    if (!openText) {
      openText = { type: 'text', text: delta }
      parts.push(openText)
      opts.onEvent({ type: 'text', text: delta, fresh: true })
    } else {
      openText.text += delta
      opts.onEvent({ type: 'text', text: delta })
    }
  }

  const bridge = registerBridge({
    tools: opts.toolSchemas,
    call: async (name, rawArgs) => {
      const args =
        rawArgs && typeof rawArgs === 'object' && !Array.isArray(rawArgs)
          ? (rawArgs as Record<string, unknown>)
          : {}
      opts.onEvent({ type: 'tool', tool: name, status: 'start', args })
      let exec: ToolExecution
      try {
        exec = await opts.execute(name, args)
      } catch (err) {
        exec = { ok: false, result: { error: (err as Error).message } }
      }
      opts.onEvent({ type: 'tool', tool: name, status: 'done', result: exec.result })
      toolsUsed.push(name)
      toolCallsOut.push({ name, args, result: exec.result })
      if (exec.part) {
        openText = null
        parts.push(exec.part)
        opts.onEvent({ type: 'part', part: exec.part })
      }
      return { ok: exec.ok, result: exec.result }
    },
  })

  const cwd = await fsp.mkdtemp(path.join(os.tmpdir(), 'n-agent-'))
  try {
    const env = { name: 'N_BRIDGE_URL', value: bridgeUrl(bridge.id) }
    if (opts.harness === 'claude') {
      await runClaudeTurn({
        cwd,
        systemText: opts.systemText,
        promptText: opts.promptText,
        images: opts.images,
        mcp: {
          command: process.execPath,
          args: [MCP_SCRIPT],
          env: { N_BRIDGE_URL: env.value },
        },
        onAgentText,
      })
    } else {
      const command =
        opts.harness === 'antigravity' ? resolveCli('agy', 'AGY_CLI') : resolveCli('opencode', 'OPENCODE_CLI')
      await runAcpTurn({
        command,
        args: ['acp'],
        cwd,
        env: opts.harness === 'opencode' ? opencodeEnv() : undefined,
        systemText: opts.systemText,
        promptText: opts.promptText,
        images: opts.images,
        mcp: { name: 'n-tools', command: process.execPath, args: [MCP_SCRIPT], env: [env] },
        onAgentText,
        sessionConfig:
          opts.harness === 'opencode' && process.env.OPENCODE_ACP_MODEL
            ? [{ configId: 'model', value: process.env.OPENCODE_ACP_MODEL }]
            : undefined,
      })
    }
  } finally {
    bridge.release()
    await fsp.rm(cwd, { recursive: true, force: true }).catch(() => {})
  }

  const final = finalizeParts(parts)
  return {
    ...final,
    tools: toolsUsed,
    ...(toolCallsOut.length ? { toolCalls: toolCallsOut } : {}),
  }
}

function opencodeEnv(): Record<string, string> {
  // The session runs in an empty temp cwd; also skip CLAUDE.md/.claude skills
  // so Narvis's prompt and N's tools are the only instructions in play.
  return {
    OPENCODE_DISABLE_PROJECT_CONFIG: '1',
    OPENCODE_DISABLE_CLAUDE_CODE: '1',
  }
}

export async function makeSubscriptionBrain(prompts: PromptSet): Promise<Brain> {
  const images = makeOpenRouterBrain(prompts)
  return {
    driver: 'subscription',

    async thread(input: ThreadInput): Promise<ThreadResult> {
      const harness = harnessName()
      const { system, promptText } = threadPrompt(prompts, input)
      const result = await runHarnessTurn({
        harness,
        systemText: system,
        promptText,
        toolSchemas: TOOL_SCHEMAS,
        execute: (name, args) => executeTool(name, args, input.tools),
        onEvent: input.onEvent,
      })
      return { text: result.text, parts: result.parts, tools: result.tools }
    },

    async fixItem(input: FixInput): Promise<FixResult> {
      const harness = harnessName()
      const { system, promptText } = fixPrompt(prompts, input)
      let changed = false
      const result = await runHarnessTurn({
        harness,
        systemText: system,
        promptText,
        images: input.images,
        toolSchemas: FIX_TOOL_SCHEMAS,
        execute: async (name, args) => {
          const exec = await executeFixTool(name, args, { kind: input.kind, id: input.id })
          if (exec.ok) changed = true
          return exec
        },
        onEvent: input.onEvent,
      })
      let item = null
      if (changed) item = input.kind === 'items' ? await getItem(input.id) : await getDraft(input.id)
      return { text: result.text, tools: result.tools, item }
    },

    describeItem: images.describeItem,
    detectItems: images.detectItems,
    cleanupImage: images.cleanupImage,
  }
}
