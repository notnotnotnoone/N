#!/usr/bin/env node
/**
 * Tiny stdio MCP server N hands to subscription harnesses (Claude Code,
 * Antigravity, OpenCode). It exposes N's own tools from the active turn and
 * forwards every call to the local N server over HTTP, so nothing about the
 * brain loop leaks into the harness.
 *
 * Env: N_BRIDGE_URL — http://127.0.0.1:<port>/api/bridge/<turnId>
 */
import readline from 'node:readline'

const url = process.env.N_BRIDGE_URL
if (!url) {
  process.stderr.write('N_BRIDGE_URL is missing.\n')
  process.exit(1)
}

const send = (message) => process.stdout.write(`${JSON.stringify(message)}\n`)
const respond = (id, result) => send({ jsonrpc: '2.0', id, result })
const fail = (id, message) => send({ jsonrpc: '2.0', id, error: { code: -32000, message } })

async function bridge(body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`N bridge failed (${res.status}): ${text.slice(0, 200)}`)
  }
  return res.json()
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity })
rl.on('close', () => process.exit(0))
rl.on('line', async (line) => {
  const trimmed = line.trim()
  if (!trimmed) return
  let msg
  try {
    msg = JSON.parse(trimmed)
  } catch {
    return
  }
  const isRequest = msg.id !== undefined && msg.id !== null
  try {
    if (msg.method === 'initialize') {
      const protocolVersion = typeof msg.params?.protocolVersion === 'string' ? msg.params.protocolVersion : '2025-06-18'
      respond(msg.id, {
        protocolVersion,
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: 'n-tools', title: 'N tools', version: '0.1.0' },
      })
      return
    }
    if (msg.method === 'notifications/initialized' || msg.method === 'notifications/cancelled' || msg.method === 'notifications/roots/list_changed') {
      return
    }
    if (msg.method === 'ping') {
      if (isRequest) respond(msg.id, {})
      return
    }
    if (msg.method === 'tools/list') {
      const data = await bridge({ op: 'list' })
      respond(msg.id, {
        tools: (data.tools || []).map((tool) => {
          const fn = tool.function || tool
          return {
            name: fn.name,
            description: fn.description,
            inputSchema: fn.parameters || { type: 'object', properties: {} },
          }
        }),
      })
      return
    }
    if (msg.method === 'tools/call') {
      const name = String(msg.params?.name || '')
      const args = msg.params?.arguments ?? {}
      const out = await bridge({ op: 'call', name, args })
      respond(msg.id, {
        content: [{ type: 'text', text: JSON.stringify(out.result ?? { ok: out.ok }) }],
        isError: out.ok === false,
      })
      return
    }
    if (isRequest) fail(msg.id, `Method not found: ${msg.method}`)
  } catch (err) {
    if (isRequest) fail(msg.id, err?.message || String(err))
  }
})
