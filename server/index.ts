import http from 'node:http'
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  approveDraft,
  createDraft,
  deleteItem,
  discardDraft,
  ensureVault,
  getDraft,
  getItem,
  imagePath,
  listDrafts,
  listItems,
  readBrief,
  readChat,
  readProfile,
  readTasteNote,
  replaceDraftRaw,
  saveCleanedPhoto,
  today,
  updateDraft,
  writeBrief,
  writeChat,
  type Brief,
  type Chat,
  type ChatMessage,
} from '../vault/store.ts'
import { cropBox, normalizeOrientation } from './crops.ts'
import { makeOpenRouterBrain } from '../brain/openrouter.ts'
import { bridgeTools, callBridge } from '../brain/bridge.ts'
import type { Brain, ErrorDetails, ToolContext, TurnMeta } from '../brain/types.ts'
import {
  applyDevConfig,
  devRuntime,
  getDevInspect,
  getDevStatus,
  getEffectivePrompts,
  runDevReset,
  runPlayground,
  updatePromptOverrides,
} from './dev.ts'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..')

function loadEnv(): void {
  try {
    const raw = fs.readFileSync(path.join(ROOT, '.env'), 'utf8')
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue
      const idx = trimmed.indexOf('=')
      if (idx < 1) continue
      const key = trimmed.slice(0, idx).trim()
      const value = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, '')
      if (process.env[key] === undefined) process.env[key] = value
    }
  } catch {
    // .env is optional; missing values surface as clear errors when needed.
  }
}
loadEnv()

const PORT = Number(process.env.PORT || 8787)
const HOST = '127.0.0.1'
const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.json': 'application/json',
  '.ico': 'image/x-icon',
}

let brain: Brain | null = null

function driverName(override?: string): string {
  return (override || devRuntime.driverOverride || process.env.BRAIN_DRIVER || 'openrouter').toLowerCase()
}

function activeModel(driver = driverName()): string {
  if (driver === 'replay') return `replay:${devRuntime.replay.speed}:${devRuntime.replay.scenario}`
  if (driver === 'opencode') return process.env.OPENCODE_MODEL || 'muse-spark-1.3-contributor'
  if (driver === 'subscription') return `subscription:${(process.env.HARNESS || 'opencode').toLowerCase()}`
  return process.env.OPENROUTER_TEXT_MODEL || 'google/gemini-2.5-flash-lite'
}

async function buildBrain(driver: string): Promise<Brain> {
  if (driver === 'replay') {
    const { makeReplayBrain } = await import('../brain/replay.ts')
    return makeReplayBrain(() => devRuntime.replay)
  }
  const prompts = await getEffectivePrompts()
  if (driver === 'subscription') {
    const { makeSubscriptionBrain } = await import('../brain/subscription.ts')
    return await makeSubscriptionBrain(prompts)
  }
  if (driver === 'opencode') {
    const { makeOpencodeBrain } = await import('../brain/opencode.ts')
    return makeOpencodeBrain(prompts)
  }
  return makeOpenRouterBrain(prompts)
}

async function getBrain(): Promise<Brain> {
  if (brain) return brain
  brain = await buildBrain(driverName())
  return brain
}

function sendJson(res: http.ServerResponse, status: number, body: unknown) {
  const raw = JSON.stringify(body)
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  res.end(raw)
}

function sseStart(res: http.ServerResponse) {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  })
  res.flushHeaders?.()
}

function sseSend(res: http.ServerResponse, event: unknown) {
  if (!res.writableEnded) res.write(`data: ${JSON.stringify(event)}\n\n`)
}

async function readBody(req: http.IncomingMessage, limit = 30 * 1024 * 1024): Promise<Buffer> {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    size += buf.length
    if (size > limit) throw new Error('File is too large (30 MB max).')
    chunks.push(buf)
  }
  return Buffer.concat(chunks)
}

async function readJsonBody(req: http.IncomingMessage): Promise<Record<string, unknown>> {
  const raw = (await readBody(req, 1024 * 1024)).toString('utf8')
  if (!raw.trim()) return {}
  return JSON.parse(raw) as Record<string, unknown>
}

function extMime(ext: string): string {
  const map: Record<string, string> = {
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    webp: 'image/webp',
    gif: 'image/gif',
    heic: 'image/heic',
  }
  return map[ext.toLowerCase()] || 'application/octet-stream'
}

/** Describe and clean one real garment photo (an original upload or a crop). */
async function finishDraft(id: string): Promise<void> {
  const started = Date.now()
  try {
    const draft = await getDraft(id)
    if (!draft) return
    const rawFile = imagePath('intake', id, draft.photos.raw)
    if (!rawFile) throw new Error('Original photo is missing.')
    const raw = await fsp.readFile(rawFile)
    const rawMime = extMime(path.extname(rawFile).slice(1))
    const b = await getBrain()

    // Read the original photo only. Background removal is optional and
    // happens on demand in the browser when the user clicks "Clean background".
    const description = await b.describeItem({ raw, rawMime })
    if (description.notGarment) {
      await updateDraft(id, {
        status: 'not_clothing',
        error: description.reason || 'That does not look like a single piece of clothing.',
        photos: { raw: draft.photos.raw, cleaned: undefined },
      })
      devRuntime.lastIntake = {
        at: new Date().toISOString(),
        id,
        driver: b.driver,
        durationMs: Date.now() - started,
        status: 'not_clothing',
        description,
      }
      return
    }

    const current = await getDraft(id)
    await updateDraft(id, {
      label: description.label,
      category: description.category,
      color: description.color,
      colorName: description.colorName,
      spec: description.spec,
      photos: { ...(current?.photos ?? draft.photos) },
      status: 'ready',
      error: undefined,
    })
    devRuntime.lastIntake = {
      at: new Date().toISOString(),
      id,
      driver: b.driver,
      durationMs: Date.now() - started,
      status: 'ready',
      description,
    }
  } catch (err) {
    devRuntime.lastIntake = {
      at: new Date().toISOString(),
      id,
      driver: driverName(),
      durationMs: Date.now() - started,
      status: 'error',
      error: (err as Error).message,
    }
    try {
      await updateDraft(id, { status: 'error', error: (err as Error).message })
    } catch {
      // Draft may have been discarded while processing.
    }
  }
}

async function processDraft(id: string): Promise<void> {
  try {
    const draft = await getDraft(id)
    if (!draft) throw new Error('Draft disappeared.')
    // A piece already cut out of a group photo is handled as one garment.
    if (draft.split) {
      await finishDraft(id)
      return
    }
    const rawFile = imagePath('intake', id, draft.photos.raw)
    if (!rawFile) throw new Error('Original photo is missing.')
    const raw = await fsp.readFile(rawFile)
    const b = await getBrain()

    const oriented = await normalizeOrientation(raw)
    const detection = await b.detectItems({ raw: oriented.buffer, rawMime: oriented.mime })
    if (detection.notGarment || !detection.boxes.length) {
      await updateDraft(id, {
        status: 'not_clothing',
        error: detection.notGarment ? detection.reason : 'That does not look like a single piece of clothing.',
        photos: { raw: draft.photos.raw, cleaned: undefined },
      })
      return
    }

    // One garment: keep the person's original photo untouched.
    if (detection.boxes.length === 1) {
      await finishDraft(id)
      return
    }

    // Several spaced-out pieces: cut one padded crop per piece and run each
    // through the same describe / cleanup / approve flow.
    if (!(await getDraft(id))) return
    const total = detection.boxes.length
    const group = id
    const baseName = (draft.originalName || 'photo').replace(/\.[^.]+$/, '')
    const crops: Buffer[] = []
    for (const box of detection.boxes) crops.push(await cropBox(oriented.buffer, box))

    await replaceDraftRaw(id, crops[0], 'image/jpeg')
    await updateDraft(id, { split: { group, index: 0, total } })
    const ids = [id]
    for (let i = 1; i < total; i++) {
      const created = await createDraft({
        buffer: crops[i],
        originalName: `${baseName}-${i + 1}.jpg`,
        mime: 'image/jpeg',
        split: { group, index: i, total },
      })
      ids.push(created.id)
    }
    await Promise.all(ids.map((draftId) => finishDraft(draftId)))
  } catch (err) {
    try {
      await updateDraft(id, { status: 'error', error: (err as Error).message })
    } catch {
      // Draft may have been discarded while processing.
    }
  }
}

/** Keep a user/assistant-only transcript from the browser short and well-formed. */
function sanitizeHistory(raw: unknown): ChatMessage[] {
  if (!Array.isArray(raw)) return []
  const out: ChatMessage[] = []
  for (const entry of raw.slice(-24)) {
    if (!entry || typeof entry !== 'object') continue
    const m = entry as Record<string, unknown>
    if (m.role !== 'user' && m.role !== 'assistant') continue
    const text = typeof m.text === 'string' ? m.text.trim() : ''
    if (!text) continue
    out.push({ role: m.role, text })
  }
  return out
}

async function handleApi(req: http.IncomingMessage, res: http.ServerResponse, url: URL): Promise<boolean> {
  const method = req.method || 'GET'
  const parts = url.pathname.split('/').filter(Boolean) // ['api', ...]

  if (parts[0] !== 'api') return false

  if (method === 'GET' && parts[1] === 'health') {
    sendJson(res, 200, {
      ok: true,
      driver: driverName(),
      harness: driverName() === 'subscription' ? (process.env.HARNESS || 'opencode').toLowerCase() : null,
      model: activeModel(),
      openrouterKey: !!process.env.OPENROUTER_API_KEY,
      opencodeKey: !!(process.env.OPENCODE_API_KEY || process.env.OPENCODE_GO_API_KEY),
    })
    return true
  }

  if (method === 'GET' && parts[1] === 'dev' && parts[2] === 'status') {
    sendJson(res, 200, getDevStatus(driverName(), activeModel()))
    return true
  }

  if (method === 'POST' && parts[1] === 'dev' && parts[2] === 'config') {
    const body = await readJsonBody(req)
    const { driverChanged } = applyDevConfig(body as Parameters<typeof applyDevConfig>[0])
    if (driverChanged) brain = null
    sendJson(res, 200, getDevStatus(driverName(), activeModel()))
    return true
  }

  if (method === 'POST' && parts[1] === 'dev' && parts[2] === 'reset') {
    const body = await readJsonBody(req)
    const action = typeof body.action === 'string' ? body.action : ''
    try {
      const result = await runDevReset(action)
      sendJson(res, 200, { ...result, status: getDevStatus(driverName(), activeModel()) })
    } catch (err) {
      sendJson(res, 400, { error: (err as Error).message })
    }
    return true
  }

  if (method === 'GET' && parts[1] === 'dev' && parts[2] === 'inspect') {
    sendJson(res, 200, await getDevInspect())
    return true
  }

  if (method === 'POST' && parts[1] === 'dev' && parts[2] === 'prompts') {
    const body = await readJsonBody(req)
    updatePromptOverrides(body as Parameters<typeof updatePromptOverrides>[0])
    brain = null
    sendJson(res, 200, {
      inspect: await getDevInspect(),
      status: getDevStatus(driverName(), activeModel()),
    })
    return true
  }

  if (method === 'POST' && parts[1] === 'dev' && parts[2] === 'playground') {
    const body = await readJsonBody(req)
    sseStart(res)
    try {
      await runPlayground(
        body as Parameters<typeof runPlayground>[0],
        async (override) => {
          const d = driverName(override)
          const b = override ? await buildBrain(d) : await getBrain()
          return { brain: b, model: activeModel(d) }
        },
        (ev) => sseSend(res, ev),
      )
    } catch (err) {
      sseSend(res, { type: 'error', error: (err as Error).message })
    }
    res.end()
    return true
  }

  if (method === 'GET' && parts[1] === 'state') {
    const [items, drafts, brief, chat, profile, tasteNote] = await Promise.all([
      listItems(),
      listDrafts(),
      readBrief(),
      readChat(),
      readProfile(),
      readTasteNote(),
    ])
    sendJson(res, 200, {
      items,
      drafts,
      brief,
      chat,
      profile,
      tasteNote,
      today: today(),
    })
    return true
  }

  if (method === 'GET' && parts[1] === 'media' && parts.length === 5) {
    const kind = parts[2] === 'items' ? 'items' : parts[2] === 'intake' ? 'intake' : null
    if (!kind) {
      sendJson(res, 404, { error: 'Not found' })
      return true
    }
    const file = imagePath(kind, parts[3], parts[4])
    if (!file) {
      sendJson(res, 404, { error: 'Image not found' })
      return true
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    })
    fs.createReadStream(file).pipe(res)
    return true
  }

  // --- Local tool bridge for subscription harnesses (scripts/n-mcp.mjs) ---

  if (method === 'POST' && parts[1] === 'bridge' && parts.length === 3) {
    const id = parts[2]
    const body = await readJsonBody(req)
    try {
      if (body.op === 'list') {
        sendJson(res, 200, { tools: bridgeTools(id) })
      } else {
        const out = await callBridge(id, String(body.name ?? ''), body.args ?? {})
        sendJson(res, 200, out)
      }
    } catch (err) {
      sendJson(res, 404, { ok: false, error: (err as Error).message })
    }
    return true
  }

  // --- Intake ---

  if (method === 'POST' && parts[1] === 'intake' && parts.length === 2) {
    const name = url.searchParams.get('name') || 'photo.jpg'
    const mime = (req.headers['content-type'] || 'image/jpeg').toString()
    const buffer = await readBody(req)
    if (!buffer.length) throw new Error('The upload was empty.')
    const draft = await createDraft({ buffer, originalName: name, mime })
    void processDraft(draft.id)
    sendJson(res, 202, { draft })
    return true
  }

  if (method === 'POST' && parts[1] === 'intake' && parts.length === 4 && parts[3] === 'retry') {
    const draft = await getDraft(parts[2])
    if (!draft) throw new Error('Draft not found.')
    const next = await updateDraft(parts[2], { status: 'processing', error: undefined })
    void processDraft(next.id)
    sendJson(res, 202, { draft: next })
    return true
  }

  if (method === 'POST' && parts[1] === 'intake' && parts.length === 4 && parts[3] === 'approve') {
    const draft = await getDraft(parts[2])
    if (!draft) throw new Error('Draft not found.')
    if (draft.status !== 'ready') throw new Error('Only a ready draft can be approved.')
    const item = await approveDraft(parts[2])
    sendJson(res, 200, { item })
    return true
  }

  if (method === 'POST' && parts[1] === 'intake' && parts.length === 4 && parts[3] === 'discard') {
    await discardDraft(parts[2])
    sendJson(res, 200, { ok: true })
    return true
  }

  if (method === 'POST' && (parts[1] === 'intake' || parts[1] === 'items') && parts.length === 4 && parts[3] === 'cleaned') {
    const kind = parts[1] as 'intake' | 'items'
    const mime = (req.headers['content-type'] || 'image/png').toString()
    const buffer = await readBody(req)
    if (!buffer.length) throw new Error('Cleaned image upload was empty.')
    const updated = await saveCleanedPhoto(kind, parts[2], buffer, mime)
    sendJson(res, 200, kind === 'intake' ? { draft: updated } : { item: updated })
    return true
  }

  // --- Closet item removal ---

  if (method === 'POST' && parts[1] === 'items' && parts.length === 4 && parts[3] === 'delete') {
    const id = parts[2]
    if (!(await getItem(id))) throw new Error('Item not found.')
    await deleteItem(id)
    const brief = await readBrief()
    if (brief) {
      let changed = false
      const outfits = brief.outfits.flatMap((o) => {
        if (!o.items.includes(id)) return [o]
        changed = true
        const items = o.items.filter((x) => x !== id)
        return items.length ? [{ ...o, items }] : []
      })
      if (changed) {
        await writeBrief({
          ...brief,
          outfits,
          chosenOutfitId: outfits.some((o) => o.id === brief.chosenOutfitId) ? brief.chosenOutfitId : null,
        })
      }
    }
    sendJson(res, 200, { ok: true })
    return true
  }

  // --- Conversation "This is wrong" fixer (per item, ephemeral transcript) ---

  if (method === 'POST' && parts[1] === 'fix' && parts.length === 2) {
    const body = await readJsonBody(req)
    const kind = body.kind === 'intake' ? 'intake' : body.kind === 'items' ? 'items' : null
    if (!kind) throw new Error('Invalid item kind.')
    const id = String(body.id ?? '')
    const message = String(body.message ?? '').trim()
    if (!message) throw new Error('Say what looks wrong first.')
    const item = kind === 'items' ? await getItem(id) : await getDraft(id)
    if (!item) throw new Error('Item not found.')
    const history = sanitizeHistory(body.history)

    const images: { mime: string; data: Buffer }[] = []
    for (const file of [item.photos.raw, item.photos.cleaned].filter(Boolean) as string[]) {
      const p = imagePath(kind, id, file)
      if (!p) continue
      images.push({ mime: extMime(path.extname(p).slice(1)), data: await fsp.readFile(p) })
    }

    const b = await getBrain()
    const fixStart = Date.now()
    sseStart(res)
    try {
      const result = await b.fixItem({
        kind,
        id,
        item,
        images,
        history,
        message,
        onEvent: (event) => sseSend(res, event),
      })
      devRuntime.lastFix = {
        at: new Date().toISOString(),
        kind,
        id,
        driver: b.driver,
        model: activeModel(),
        durationMs: Date.now() - fixStart,
        message,
        tools: result.tools,
      }
      sseSend(res, { type: 'done', assistant: result.text, item: result.item })
    } catch (err) {
      devRuntime.lastFix = {
        at: new Date().toISOString(),
        kind,
        id,
        driver: b.driver,
        model: activeModel(),
        durationMs: Date.now() - fixStart,
        message,
        tools: [],
        error: (err as Error).message,
      }
      sseSend(res, { type: 'error', error: (err as Error).message })
    }
    res.end()
    return true
  }

  // --- Daily Brief thread ---

  if (method === 'POST' && parts[1] === 'brief' && parts[2] === 'thread') {
    const body = await readJsonBody(req)
    const message = typeof body.message === 'string' ? body.message.trim() : ''
    const directionId = typeof body.directionId === 'string' ? body.directionId : ''
    const start = body.start === true

    const [items, profile, tasteNote] = await Promise.all([listItems(), readProfile(), readTasteNote()])
    if (!items.length) {
      sendJson(res, 400, { error: 'Your Closet is empty. Add a piece in Intake first.' })
      return true
    }

    const priorChat = await readChat()
    let brief: Brief = (await readBrief()) ?? {
      date: today(),
      context: '',
      directions: [],
      outfits: [],
      chosenOutfitId: null,
    }
    const priorBrief = brief

    if (directionId) {
      if (!brief.directions.some((d) => d.id === directionId)) {
        sendJson(res, 400, { error: 'That direction is no longer on screen.' })
        return true
      }
      brief = { ...brief, directions: brief.directions.map((d) => (d.id === directionId ? { ...d, picked: true } : d)) }
    }

    if (start && priorChat.messages.length === 0) {
      brief = { ...brief, context: message }
    }
    if (!message && !start) {
      sendJson(res, 400, { error: 'Say something first.' })
      return true
    }

    const chat: Chat = { date: today(), messages: [...priorChat.messages] }
    if (message) chat.messages.push({ role: 'user', text: message })

    await writeBrief(brief)
    await writeChat(chat)

    const b = await getBrain()
    const ctx: ToolContext = {
      items,
      brief,
      saveBrief: async (next) => {
        brief = next
        ctx.brief = next
        await writeBrief(next)
      },
      onBrief: (next) => sseSend(res, { type: 'brief', brief: next }),
    }

    sseStart(res)
    const turnStart = Date.now()
    let firstTokenAt: number | null = null
    try {
      sseSend(res, { type: 'meta', driver: driverName(), model: activeModel() })
      sseSend(res, { type: 'brief', brief: ctx.brief })
      const result = await b.thread({
        messages: chat.messages,
        brief: ctx.brief,
        items,
        profile,
        tasteNote,
        tools: ctx,
        onEvent: (event) => {
          if (event.type === 'text' && firstTokenAt === null && event.text) {
            firstTokenAt = Date.now()
          }
          sseSend(res, event)
        },
      })
      const assistant: ChatMessage = {
        role: 'assistant',
        text: result.text,
        parts: result.parts,
        tools: result.tools,
      }
      const meta: TurnMeta = {
        driver: driverName(),
        model: activeModel(),
        durationMs: Date.now() - turnStart,
        ...(firstTokenAt !== null ? { ttftMs: firstTokenAt - turnStart } : {}),
        ...(result.usage ? { usage: result.usage } : {}),
        ...(result.reasoning ? { reasoning: result.reasoning } : {}),
        ...(result.toolCalls ? { toolCalls: result.toolCalls } : {}),
      }
      chat.messages.push(assistant)
      await writeChat(chat)
      await writeBrief(ctx.brief)
      devRuntime.lastTurn = {
        at: new Date().toISOString(),
        driver: b.driver,
        model: activeModel(),
        durationMs: Date.now() - turnStart,
        ...(firstTokenAt !== null ? { ttftMs: firstTokenAt - turnStart } : {}),
        itemCount: items.length,
        tasteNoteChars: tasteNote.length,
        tools: result.tools,
        ...(result.usage ? { usage: result.usage } : {}),
        ...(result.reasoning ? { reasoning: result.reasoning } : {}),
        ...(result.toolCalls ? { toolCalls: result.toolCalls } : {}),
        contextPreview: `Context: "${brief.context || '(none)'}" · ${items.length} items · Taste Note ${tasteNote.length} chars · ${chat.messages.length} msgs`,
      }
      sseSend(res, { type: 'done', chat, brief: ctx.brief, assistant, meta })
    } catch (err) {
      await writeBrief(priorBrief).catch(() => {})
      await writeChat(priorChat).catch(() => {})
      const rawDetails = (err as Error & { details?: ErrorDetails }).details
      const details: ErrorDetails = {
        driver: rawDetails?.driver ?? driverName(),
        model: rawDetails?.model ?? activeModel(),
        ...(rawDetails?.status !== undefined ? { status: rawDetails.status } : {}),
        raw: rawDetails?.raw ?? ((err as Error).stack || (err as Error).message),
      }
      devRuntime.lastTurn = {
        at: new Date().toISOString(),
        driver: b.driver,
        model: activeModel(),
        durationMs: Date.now() - turnStart,
        itemCount: items.length,
        tasteNoteChars: tasteNote.length,
        tools: [],
        error: (err as Error).message,
      }
      sseSend(res, { type: 'error', error: (err as Error).message, details })
    }
    res.end()
    return true
  }

  if (method === 'POST' && parts[1] === 'brief' && parts[2] === 'choose' && parts.length === 3) {
    const body = await readJsonBody(req)
    const outfitId = String(body.outfitId ?? '')
    const brief = await readBrief()
    if (!brief) throw new Error('No Daily Brief today.')
    if (!brief.outfits.some((o) => o.id === outfitId)) throw new Error('Outfit not found.')
    const saved = await writeBrief({
      ...brief,
      chosenOutfitId: brief.chosenOutfitId === outfitId ? null : outfitId,
    })
    sendJson(res, 200, { brief: saved })
    return true
  }

  return false
}

async function serveStatic(req: http.IncomingMessage, res: http.ServerResponse, url: URL): Promise<void> {
  const dist = path.join(ROOT, 'ui', 'dist')
  const index = path.join(dist, 'index.html')
  if (!fs.existsSync(index)) {
    res.writeHead(404, { 'Content-Type': 'text/plain' })
    res.end('UI build not found. Run the Vite dev server or `npm --prefix ui run build`.')
    return
  }
  const rawPath = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname)
  const candidate = path.resolve(dist, `.${rawPath}`)
  const safe = candidate.startsWith(dist) && fs.existsSync(candidate) && fs.statSync(candidate).isFile()
  const file = safe ? candidate : index
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' })
  fs.createReadStream(file).pipe(res)
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`)
    const handled = await handleApi(req, res, url)
    if (handled) return
    if (url.pathname.startsWith('/api')) {
      sendJson(res, 404, { error: 'Not found' })
      return
    }
    if (req.method === 'GET') {
      await serveStatic(req, res, url)
      return
    }
    res.writeHead(405, { 'Content-Type': 'text/plain' })
    res.end('Method not allowed')
  } catch (err) {
    if (res.headersSent) {
      sseSend(res, { type: 'error', error: (err as Error).message })
      res.end()
    } else {
      const message = (err as Error).message || 'Something went wrong.'
      const status = /not found/i.test(message) ? 404 : /missing|invalid|empty|first|no style|too large|only a ready|cannot be|must be|say what|say something|no fields/i.test(message) ? 400 : 500
      sendJson(res, status, { error: message })
    }
  }
})

ensureVault()
server.listen(PORT, HOST, () => {
  console.log(`N local server on http://${HOST}:${PORT} (driver: ${driverName()}, model: ${activeModel()})`)
})
