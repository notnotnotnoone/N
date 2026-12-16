import { randomUUID } from 'node:crypto'
import type { ToolSchema } from './tools.ts'

/**
 * In-process bridge between the stdio MCP helper (`scripts/n-mcp.mjs`) that a
 * subscription harness spawns and the active N agent turn. A turn registers
 * its tool list + executor under a random id; the helper calls back into the
 * local server with that id, and the executor returns JSON results (while
 * emitting the same part/brief events the API drivers emit).
 */
export interface BridgeTurn {
  tools: ToolSchema[]
  call(name: string, args: unknown): Promise<{ ok: boolean; result: unknown }>
}

const bridges = new Map<string, BridgeTurn>()

export function registerBridge(turn: BridgeTurn): { id: string; release: () => void } {
  const id = randomUUID()
  bridges.set(id, turn)
  const release = () => {
    if (bridges.get(id) === turn) bridges.delete(id)
  }
  return { id, release }
}

export function bridgeTools(id: string): ToolSchema[] {
  const turn = bridges.get(id)
  if (!turn) throw new Error('No active N agent turn for this bridge (it may have finished).')
  return turn.tools
}

export async function callBridge(id: string, name: string, args: unknown): Promise<{ ok: boolean; result: unknown }> {
  const turn = bridges.get(id)
  if (!turn) throw new Error('No active N agent turn for this bridge (it may have finished).')
  return turn.call(name, args)
}

/** URL the MCP helper uses to reach the local server for one turn. */
export function bridgeUrl(id: string): string {
  const port = Number(process.env.PORT || 8787)
  return `http://127.0.0.1:${port}/api/bridge/${id}`
}
