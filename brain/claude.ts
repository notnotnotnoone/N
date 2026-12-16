import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process'
import { StringDecoder } from 'node:string_decoder'
import { killTree, resolveCli } from './bin.ts'

/**
 * Runs one fresh Claude Code print-mode session for a turn, using the CLI's
 * stream-json input/output. N's own tools arrive through a stdio MCP config;
 * built-in coding tools are disabled and user/project settings are skipped so
 * Narvis's persona is the only system prompt in play.
 */
export interface ClaudeRunOptions {
  cwd: string
  systemText: string
  promptText: string
  images?: { mime: string; data: Buffer }[]
  mcp: {
    command: string
    args: string[]
    env: Record<string, string>
  }
  onAgentText: (delta: string) => void
  timeoutMs?: number
}

export async function runClaudeTurn(opts: ClaudeRunOptions): Promise<{ agentLabel: string }> {
  const bin = resolveCli('claude', 'CLAUDE_CLI')
  const mcpConfig = JSON.stringify({
    mcpServers: {
      n: {
        type: 'stdio',
        command: opts.mcp.command,
        args: opts.mcp.args,
        env: opts.mcp.env,
      },
    },
  })
  const args = [
    '-p',
    '--output-format',
    'stream-json',
    '--include-partial-messages',
    '--verbose',
    '--input-format',
    'stream-json',
    '--system-prompt',
    opts.systemText,
    '--setting-sources',
    '',
    '--tools',
    '',
    '--disable-slash-commands',
    '--strict-mcp-config',
    '--mcp-config',
    mcpConfig,
    '--permission-mode',
    'bypassPermissions',
    '--no-session-persistence',
  ]
  if (process.env.CLAUDE_MODEL) args.push('--model', process.env.CLAUDE_MODEL)

  const proc = spawn(bin, args, {
    cwd: opts.cwd,
    env: { ...process.env },
    stdio: ['pipe', 'pipe', 'pipe'],
    windowsHide: true,
  }) as ChildProcessWithoutNullStreams

  let stderr = ''
  let buffer = ''
  const outDec = new StringDecoder('utf8')
  const errDec = new StringDecoder('utf8')
  let settled = false
  let exited = false
  let exitNote = ''

  const result = await new Promise<{ agentLabel: string }>((resolve, reject) => {
    const finish = (fn: () => void) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      fn()
    }
    const timer = setTimeout(() => {
      finish(() => reject(new Error(`Claude timed out after ${Math.round((opts.timeoutMs ?? 300000) / 1000)}s.`)))
      if (!exited) killTree(proc)
    }, opts.timeoutMs ?? 300000)

    proc.stderr.on('data', (chunk: Buffer) => {
      stderr = `${stderr}${errDec.write(chunk)}`.slice(-3000)
    })
    proc.on('error', (err) => finish(() => reject(new Error(`Could not start Claude: ${err.message}`))))
    proc.on('exit', (code, signal) => {
      exited = true
      exitNote = `Claude exited (code ${code ?? 'null'}${signal ? `, signal ${signal}` : ''}).`
      if (!settled) {
        finish(() =>
          reject(new Error(`${exitNote}${stderr ? ` ${stderr.trim().slice(-500)}` : ''}`)),
        )
      }
    })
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
        if (msg.type === 'stream_event') {
          const ev = msg.event
          if (
            ev?.type === 'content_block_delta' &&
            ev.delta?.type === 'text_delta' &&
            typeof ev.delta.text === 'string' &&
            ev.delta.text
          ) {
            opts.onAgentText(ev.delta.text)
          }
        } else if (msg.type === 'result') {
          if (msg.is_error) {
            const detail =
              typeof msg.result === 'string' && msg.result.trim()
                ? msg.result.trim().slice(0, 400)
                : typeof msg.subtype === 'string'
                  ? msg.subtype
                  : 'unknown error'
            finish(() => reject(new Error(`Claude could not answer: ${detail}`)))
          } else {
            finish(() => resolve({ agentLabel: 'Claude Code' }))
          }
          return
        }
      }
    })

    const content: unknown[] = [{ type: 'text', text: opts.promptText }]
    for (const img of opts.images ?? []) {
      content.push({
        type: 'image',
        source: { type: 'base64', media_type: img.mime, data: img.data.toString('base64') },
      })
    }
    const inputLine = JSON.stringify({
      type: 'user',
      message: { role: 'user', content },
    })
    try {
      proc.stdin.write(`${inputLine}\n`)
    } catch (err) {
      finish(() => reject(new Error(`Claude stdin closed early: ${(err as Error).message}`)))
    }
  }).finally(() => {
    killTree(proc)
  })

  return result
}
