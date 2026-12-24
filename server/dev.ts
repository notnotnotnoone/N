import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  clearVaultData,
  ensureVault,
  getDayOffset,
  listItems,
  readBrief,
  readProfile,
  readTasteNote,
  resetTodayState,
  restoreDevSeed,
  saveDevSeed,
  setDayOffset,
  today,
  type Brief,
} from '../vault/store.ts'
import { loadPrompts } from '../brain/prompts.ts'
import { FIX_TOOL_SCHEMAS, TOOL_SCHEMAS } from '../brain/tools.ts'
import type { ReplayConfig, ReplayScenario, ReplaySpeed } from '../brain/replay.ts'
import type { Brain, ChatStreamEvent, PromptSet, TokenUsage, ToolCallDetail, ToolContext } from '../brain/types.ts'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..')
const DEV_VAULT_DIR = path.join(ROOT, 'vault', 'dev-data')
const DEV_SEED_DIR = path.join(ROOT, 'vault', 'dev-seed')

export interface TurnTrace {
  at: string
  driver: string
  model: string
  durationMs: number
  ttftMs?: number
  itemCount: number
  tasteNoteChars: number
  tools: string[]
  usage?: TokenUsage
  reasoning?: string
  toolCalls?: ToolCallDetail[]
  contextPreview?: string
  error?: string
}

export interface IntakeTrace {
  at: string
  id: string
  driver: string
  durationMs: number
  status: string
  description?: unknown
  error?: string
}

export interface FixTrace {
  at: string
  kind: 'items' | 'intake'
  id: string
  driver: string
  model: string
  durationMs: number
  message: string
  tools: string[]
  error?: string
}

export interface DevRuntime {
  devVault: boolean
  driverOverride: string | null
  replay: ReplayConfig
  promptOverrides: Partial<PromptSet>
  lastTurn: TurnTrace | null
  lastIntake: IntakeTrace | null
  lastFix: FixTrace | null
}

export const devRuntime: DevRuntime = {
  devVault: false,
  driverOverride: null,
  replay: { speed: 'fast', scenario: 'normal' },
  promptOverrides: {},
  lastTurn: null,
  lastIntake: null,
  lastFix: null,
}

export async function getEffectivePrompts(): Promise<PromptSet> {
  const base = await loadPrompts()
  return {
    ...base,
    ...Object.fromEntries(
      Object.entries(devRuntime.promptOverrides).filter(([, v]) => typeof v === 'string' && v.length > 0),
    ),
  }
}

export function updatePromptOverrides(body: {
  overrides?: Partial<Record<keyof PromptSet, string | null>>
  resetAll?: boolean
}): Partial<PromptSet> {
  if (body.resetAll) {
    devRuntime.promptOverrides = {}
    return devRuntime.promptOverrides
  }
  const keys: (keyof PromptSet)[] = ['narvis', 'dailyBrief', 'itemFix', 'itemDescription', 'itemDetect', 'imageCleanup']
  if (body.overrides) {
    for (const k of keys) {
      if (!(k in body.overrides)) continue
      const val = body.overrides[k]
      if (val === null || val === undefined || val === '') {
        delete devRuntime.promptOverrides[k]
      } else {
        devRuntime.promptOverrides[k] = String(val)
      }
    }
  }
  return devRuntime.promptOverrides
}

export async function getDevInspect() {
  const defaults = await loadPrompts()
  const effective = await getEffectivePrompts()
  return {
    prompts: {
      defaults,
      overrides: devRuntime.promptOverrides,
      effective,
    },
    schemas: {
      thread: TOOL_SCHEMAS,
      fix: FIX_TOOL_SCHEMAS,
    },
    traces: {
      brief: devRuntime.lastTurn,
      intake: devRuntime.lastIntake,
      fix: devRuntime.lastFix,
    },
  }
}

export function setDevVault(enabled: boolean): void {
  devRuntime.devVault = enabled
  if (enabled) {
    process.env.VAULT_DIR = DEV_VAULT_DIR
    ensureVault()
  } else {
    delete process.env.VAULT_DIR
    ensureVault()
  }
}

export function seedItemCount(): number {
  const itemsDir = path.join(DEV_SEED_DIR, 'items')
  if (!fs.existsSync(itemsDir)) return 0
  return fs.readdirSync(itemsDir).filter((name) => {
    try {
      return fs.statSync(path.join(itemsDir, name)).isDirectory()
    } catch {
      return false
    }
  }).length
}

export function hasDevSeed(): boolean {
  return fs.existsSync(DEV_SEED_DIR)
}

export function getDevStatus(activeDriver: string, activeModel: string) {
  return {
    devVault: devRuntime.devVault,
    hasSeed: hasDevSeed(),
    seedCount: seedItemCount(),
    dayOffset: getDayOffset(),
    today: today(),
    driver: activeDriver,
    driverOverride: devRuntime.driverOverride,
    model: activeModel,
    replay: devRuntime.replay,
    overrideKeys: Object.keys(devRuntime.promptOverrides),
    lastTurn: devRuntime.lastTurn,
  }
}

export function applyDevConfig(body: {
  devVault?: boolean
  driver?: string | null
  replay?: Partial<ReplayConfig>
}): { driverChanged: boolean } {
  let driverChanged = false
  if (typeof body.devVault === 'boolean') {
    setDevVault(body.devVault)
  }
  if (body.driver !== undefined) {
    const next = body.driver ? String(body.driver).toLowerCase() : null
    if (next !== devRuntime.driverOverride) {
      devRuntime.driverOverride = next
      driverChanged = true
    }
  }
  if (body.replay) {
    const speeds: ReplaySpeed[] = ['instant', 'fast', 'realistic']
    const scenarios: ReplayScenario[] = ['normal', 'slow-early-click', 'refusal', 'error']
    if (body.replay.speed && speeds.includes(body.replay.speed)) {
      devRuntime.replay.speed = body.replay.speed
    }
    if (body.replay.scenario && scenarios.includes(body.replay.scenario)) {
      devRuntime.replay.scenario = body.replay.scenario
    }
  }
  return { driverChanged }
}

export async function runDevReset(action: string): Promise<{ ok: boolean; message: string }> {
  if (action === 'today') {
    await resetTodayState(today())
    return { ok: true, message: `Cleared today's brief and chat (${today()}).` }
  }
  if (action === 'next-day') {
    setDayOffset(getDayOffset() + 1)
    return { ok: true, message: `Simulated next day: ${today()}.` }
  }
  if (action === 'reset-day') {
    setDayOffset(0)
    return { ok: true, message: `Returned to real calendar day: ${today()}.` }
  }
  if (!devRuntime.devVault) {
    throw new Error('Enable Dev Vault before modifying closet items.')
  }
  if (action === 'empty') {
    await clearVaultData()
    return { ok: true, message: 'Emptied Dev Vault.' }
  }
  if (action === 'save-seed') {
    const count = await saveDevSeed(DEV_SEED_DIR)
    return { ok: true, message: `Saved Dev Vault seed (${count} items).` }
  }
  if (action === 'restore-seed') {
    const restored = await restoreDevSeed(DEV_SEED_DIR)
    if (!restored) throw new Error('No Dev Vault seed saved yet. Drop test photos in Dev Vault and click "Save as Seed" first.')
    return { ok: true, message: `Restored Dev Vault from saved seed (${seedItemCount()} items).` }
  }
  throw new Error(`Unknown reset action: ${action}`)
}

const sleep = (ms: number) => (ms > 0 ? new Promise<void>((r) => setTimeout(r, ms)) : Promise.resolve())

export async function runPlayground(
  body: {
    mode?: 'chat' | 'micro'
    prompt?: string
    microType?: 'prose' | 'directions' | 'outfits' | 'tools' | 'error'
    driver?: string
  },
  getBrainFor: (driver?: string) => Promise<{ brain: Brain; model: string }>,
  send: (event: ChatStreamEvent | { type: 'trace'; trace: unknown }) => void,
): Promise<void> {
  const started = Date.now()

  if (body.mode === 'micro') {
    const micro = body.microType ?? 'prose'
    const delayMs = devRuntime.replay.speed === 'instant' ? 0 : devRuntime.replay.speed === 'fast' ? 22 : 55

    if (micro === 'error') {
      send({ type: 'text', text: 'Starting micro-interaction test… ', fresh: true })
      await sleep(Math.max(delayMs, 90))
      send({ type: 'error', error: 'Simulated stream interruption from Model Playground.' })
      return
    }

    if (micro === 'tools') {
      for (const tool of ['list_closet', 'get_brief', 'generate_directions']) {
        send({ type: 'tool', tool, status: 'start' })
        await sleep(Math.max(delayMs * 6, 180))
        send({ type: 'tool', tool, status: 'done' })
      }
      send({ type: 'text', text: 'All three tool steps completed cleanly.', fresh: true })
      send({ type: 'trace', trace: { mode: 'micro:tools', durationMs: Date.now() - started } })
      send({ type: 'done' })
      return
    }

    if (micro === 'directions') {
      send({ type: 'text', text: 'Streaming **five direction cards** inline:\n\n', fresh: true })
      const directions = [
        { id: 'pg-1', title: 'Quiet Monochrome', line: 'Clean tonal layers with zero visual noise.' },
        { id: 'pg-2', title: 'Relaxed Tailoring', line: 'Soft structure that feels effortless all day.' },
        { id: 'pg-3', title: 'Warm Texture', line: 'Knitwear and matte fabrics balanced together.' },
        { id: 'pg-4', title: 'Sharp & Minimal', line: 'Crisp proportions with one subtle anchor.' },
        { id: 'pg-5', title: 'Easy Errands', line: 'Unfussy, comfortable, and put-together.' },
      ]
      const brief: Brief = { date: today(), context: 'Playground', directions, outfits: [], chosenOutfitId: null }
      send({ type: 'brief', brief })
      send({ type: 'part', part: { type: 'directions', directionIds: directions.map((d) => d.id) } })
      send({ type: 'trace', trace: { mode: 'micro:directions', durationMs: Date.now() - started } })
      send({ type: 'done', brief })
      return
    }

    if (micro === 'outfits') {
      const items = await listItems()
      if (items.length === 0) {
        send({ type: 'text', text: 'Your active closet is empty—drop in at least 1 test photo in Intake to preview a real 2D outfit stack here.', fresh: true })
        send({ type: 'done' })
        return
      }
      const outfits = [
        { id: 'pg-outfit-1', title: 'Playground Stack A', items: items.slice(0, 4).map((i) => i.id) },
        { id: 'pg-outfit-2', title: 'Playground Stack B', items: [...items].reverse().slice(0, 4).map((i) => i.id) },
      ]
      const brief: Brief = { date: today(), context: 'Playground', directions: [], outfits, chosenOutfitId: null }
      send({ type: 'text', text: 'Rendering **2D mannequin stacks** using your current vault items:\n\n', fresh: true })
      send({ type: 'brief', brief })
      for (const o of outfits) {
        send({ type: 'part', part: { type: 'outfit', outfitId: o.id } })
      }
      send({ type: 'trace', trace: { mode: 'micro:outfits', itemCount: items.length, durationMs: Date.now() - started } })
      send({ type: 'done', brief })
      return
    }

    const words = 'Testing *italic* and **bold** streaming prose cadence—watching the caret, line-wrapping, and settle timing.'.split(/(\s+)/)
    let first = true
    for (const w of words) {
      if (!w) continue
      send({ type: 'text', text: w, ...(first ? { fresh: true } : {}) })
      first = false
      if (delayMs > 0) await sleep(delayMs)
    }
    send({ type: 'trace', trace: { mode: 'micro:prose', durationMs: Date.now() - started } })
    send({ type: 'done' })
    return
  }

  const promptText = (body.prompt || '').trim() || 'Give me a quick 2-sentence style check on my current closet.'
  const { brain, model } = await getBrainFor(body.driver)
  const [items, profile, tasteNote, existingBrief] = await Promise.all([
    listItems(),
    readProfile(),
    readTasteNote(),
    readBrief(today()),
  ])
  const brief: Brief = existingBrief
    ? JSON.parse(JSON.stringify(existingBrief))
    : { date: today(), context: 'Playground', directions: [], outfits: [], chosenOutfitId: null }

  const tools: ToolContext = {
    items,
    brief,
    onBrief: (b) => send({ type: 'brief', brief: b }),
  }

  const result = await brain.thread({
    messages: [{ role: 'user', text: promptText }],
    brief,
    items,
    profile,
    tasteNote,
    tools,
    onEvent: (ev) => send(ev),
  })

  send({
    type: 'trace',
    trace: {
      mode: 'chat',
      driver: brain.driver,
      model,
      durationMs: Date.now() - started,
      itemCount: items.length,
      tasteNoteChars: tasteNote.length,
      tools: result.tools,
      ...(result.usage ? { usage: result.usage } : {}),
      ...(result.reasoning ? { reasoning: result.reasoning } : {}),
      ...(result.toolCalls ? { toolCalls: result.toolCalls } : {}),
    },
  })
  send({ type: 'done', brief })
}
