import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process'
import { StringDecoder } from 'node:string_decoder'
import { killTree } from './bin.ts'

/**
 * Minimal Agent Client Protocol client over stdio (newline-delimited JSON-RPC).
 * Starts a harness (OpenCode `acp`, Antigravity `agy acp`), opens one fresh
 * session wired to N's stdio MCP bridge, sends a single prompt and streams the
 * agent's text chunks back. Keeps no state between turns.
 */

export interface AcpRunOptions {
  command: string
  args: string[]
  cwd: string
  env?: Record<string, string | undefined>
  /** Our system/context block. Embedded in the prompt unless the harness supports systemPrompt. */
  systemText: string
  /** The user prompt text (transcript + latest message). */
  promptText: string
  images?: { mime: string; data: Buffer }[]
  mcp: {
    name: string
    command: string
    args: string[]
    env: { name: string; value: string }[]
  }
  onAgentText: (delta: string) => void
  /** Optional ACP session config overrides applied right after session/new (e.g. model). */
  sessionConfig?: { configId: string; value: string }[]
  timeoutMs?: number
}

interface Pending {
  resolve: (value: any) => void
  reject: (error: Error) => void
}

export async function runAcpTurn(opts: AcpRunOptions): Promise<{ stopReason: string; agentLabel: string }> {
  const proc = spawn(opts.command, opts.args, {
    cwd: opts.cwd,
    env: { ...process.env, ...(opts.env ?? {}) },
    stdio: ['pipe', 'pipe', 'pipe'],
    windowsHide: true,
  }) as ChildProcessWithoutNullStreams

  let nextId = 1
  const pending = new Map<number, Pending>()
  let stderr = ''
  let exited = false
  let exitInfo = ''
  let buffer = ''
  let sessionId = ''
  let agentLabel = opts.command

  const failAll = (message: string) => {
    for (const [, p] of pending) p.reject(new Error(message))
    pending.clear()
  }

  const write = (message: unknown) => {
    if (exited || proc.stdin.destroyed) return
    proc.stdin.write(`${JSON.stringify(message)}\n`)
  }

  const request = (method: string, params: unknown): Promise<any> => {
    const id = nextId++
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject })
      write({ jsonrpc: '2.0', id, method, params })
    })
  }

  const handleMessage = (msg: any) => {
    if (!msg || typeof msg !== 'object') return
    const isRequest = msg.id !== undefined && msg.id !== null
    if (isRequest && msg.method) {
      // Agent → client request.
      if (msg.method === 'session/request_permission') {
        const options: any[] = Array.isArray(msg.params?.options) ? msg.params.options : []
        const allow = options.find((o) => o?.kind === 'allow_once') ?? options.find((o) => o?.kind === 'allow_always')
        if (allow) {
          write({ jsonrpc: '2.0', id: msg.id, result: { outcome: { outcome: 'selected', optionId: allow.optionId } } })
        } else {
          write({ jsonrpc: '2.0', id: msg.id, result: { outcome: { outcome: 'cancelled' } } })
        }
      } else {
        write({ jsonrpc: '2.0', id: msg.id, error: { code: -32601, message: `N client does not support ${msg.method}` } })
      }
      return
    }
    if (isRequest && pending.has(msg.id)) {
      const p = pending.get(msg.id)!
      pending.delete(msg.id)
      if (msg.error) {
        const err = new Error(msg.error.message || JSON.stringify(msg.error))
        ;(err as Error & { code?: unknown }).code = msg.error.code
        p.reject(err)
      } else {
        p.resolve(msg.result)
      }
      return
    }
    if (msg.method === 'session/update') {
      const update = msg.params?.update
      if (!update) return
      if (update.sessionUpdate === 'agent_message_chunk') {
        const content = update.content
        if (content?.type === 'text' && typeof content.text === 'string' && content.text) {
          opts.onAgentText(content.text)
        }
      }
      return
    }
  }

  const outDec = new StringDecoder('utf8')
  const errDec = new StringDecoder('utf8')
  proc.stdout.on('data', (chunk: Buffer) => {
    buffer += outDec.write(chunk)
    let idx: number
    while ((idx = buffer.indexOf('\n')) >= 0) {
      const line = buffer.slice(0, idx).trim()
      buffer = buffer.slice(idx + 1)
      if (!line) continue
      let msg: any
      try {
        msg = JSON.parse(line)
      } catch {
        continue
      }
      handleMessage(msg)
    }
  })
  proc.stderr.on('data', (chunk: Buffer) => {
    stderr = `${stderr}${errDec.write(chunk)}`.slice(-3000)
  })
  proc.on('error', (err) => {
    exited = true
    failAll(`Could not start ${opts.command}: ${err.message}`)
  })
  proc.on('exit', (code, signal) => {
    exited = true
    exitInfo = `Harness exited (code ${code ?? 'null'}${signal ? `, signal ${signal}` : ''}).`
    failAll(`${exitInfo}${stderr ? ` ${stderr.trim().slice(-400)}` : ''}`)
  })

  const timer = setTimeout(() => {
    exitInfo = `Harness timed out after ${Math.round((opts.timeoutMs ?? 300000) / 1000)}s.`
    failAll(exitInfo)
  }, opts.timeoutMs ?? 300000)

  try {
    const init = await request('initialize', {
      protocolVersion: 1,
      clientCapabilities: {},
      clientInfo: { name: 'n-local', title: 'N', version: '0.1.0' },
    })
    const caps = init?.agentCapabilities ?? {}
    if (init?.agentInfo?.name) agentLabel = String(init.agentInfo.name)

    const promptCaps = caps.promptCapabilities ?? {}
    if (opts.images?.length && !promptCaps.image) {
      throw new Error(`${agentLabel} does not advertise image input over ACP, so Narvis cannot inspect the photos in this harness.`)
    }

    const systemPromptCap = caps.sessionCapabilities?.systemPrompt
    const supportsOverride = !!systemPromptCap?.mode?.override
    const supportsAppend = !!systemPromptCap && !supportsOverride

    const params: Record<string, unknown> = {
      cwd: opts.cwd,
      mcpServers: [
        {
          name: opts.mcp.name,
          command: opts.mcp.command,
          args: opts.mcp.args,
          env: opts.mcp.env,
        },
      ],
    }
    let promptText = opts.promptText
    if (supportsOverride) {
      params.systemPrompt = { mode: 'override', content: [{ type: 'text', text: opts.systemText }] }
    } else if (supportsAppend) {
      params.systemPrompt = { mode: 'append', content: [{ type: 'text', text: opts.systemText }] }
    } else {
      promptText = combineSystemAndPrompt(opts.systemText, opts.promptText)
    }

    const session = await request('session/new', params)
    sessionId = String(session?.sessionId ?? '')
    if (!sessionId) throw new Error(`${agentLabel} did not return a session id.`)
    for (const entry of opts.sessionConfig ?? []) {
      await request('session/set_config_option', {
        sessionId,
        configId: entry.configId,
        value: entry.value,
      })
    }

    const promptBlocks: unknown[] = [{ type: 'text', text: promptText }]
    for (const img of opts.images ?? []) {
      promptBlocks.push({ type: 'image', data: img.data.toString('base64'), mimeType: img.mime })
    }
    const result = await request('session/prompt', { sessionId, prompt: promptBlocks })
    const stopReason = String(result?.stopReason ?? 'end_turn')
    if (stopReason !== 'end_turn' && stopReason !== 'max_tokens' && stopReason !== 'max_turn_requests') {
      throw new Error(`${agentLabel} stopped the turn: ${stopReason}.`)
    }
    return { stopReason, agentLabel }
  } finally {
    clearTimeout(timer)
    killTree(proc)
  }
}

export function combineSystemAndPrompt(systemText: string, promptText: string): string {
  return [
    'Standing instructions and context for this conversation:',
    '',
    systemText,
    '',
    '---',
    '',
    'Conversation (continue it as Narvis, replying to the person’s latest message; use your tools when they help):',
    '',
    promptText,
  ].join('\n')
}
