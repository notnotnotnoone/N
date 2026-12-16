import http from 'node:http'
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  approveDraft,
  createDraft,
  discardDraft,
  ensureVault,
  getDraft,
  imagePath,
  listDrafts,
  listItems,
  readBrief,
  readChat,
  readProfile,
  readTasteNote,
  today,
  updateDraft,
  writeBrief,
  writeChat,
  type Brief,
  type Direction,
} from '../vault/store.ts'
import { loadPrompts } from '../brain/prompts.ts'
import { makeOpenRouterBrain } from '../brain/openrouter.ts'
import type { Brain } from '../brain/types.ts'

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

async function getBrain(): Promise<Brain> {
  if (brain) return brain
  const prompts = await loadPrompts()
  const driver = (process.env.BRAIN_DRIVER || 'openrouter').toLowerCase()
  if (driver === 'subscription') {
    const { makeSubscriptionBrain } = await import('../brain/subscription.ts')
    brain = await makeSubscriptionBrain(prompts)
    return brain
  }
  brain = makeOpenRouterBrain(prompts)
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

async function processDraft(id: string): Promise<void> {
  try {
    const draft = await getDraft(id)
    if (!draft) throw new Error('Draft disappeared.')
    const rawFile = imagePath('intake', id, draft.photos.raw)
    if (!rawFile) throw new Error('Original photo is missing.')
    const raw = await fsp.readFile(rawFile)
    const rawMime = extMime(path.extname(rawFile).slice(1))
    const b = await getBrain()
    const cleaned = await b.cleanupImage({ raw, rawMime })
    const ext = cleaned.mime === 'image/png' ? 'png' : cleaned.mime === 'image/webp' ? 'webp' : 'jpg'
    const cleanedFile = `cleaned.${ext}`
    const cleanedPath = path.join(path.dirname(rawFile), cleanedFile)
    await fsp.writeFile(cleanedPath, cleaned.buffer)
    const description = await b.describeItem({ raw, rawMime, cleaned: cleaned.buffer, cleanedMime: cleaned.mime })
    await updateDraft(id, {
      ...description,
      photos: { ...draft.photos, cleaned: cleanedFile },
      status: 'ready',
    })
  } catch (err) {
    try {
      await updateDraft(id, { status: 'error', error: (err as Error).message })
    } catch {
      // Draft may have been discarded while processing.
    }
  }
}

async function handleApi(req: http.IncomingMessage, res: http.ServerResponse, url: URL): Promise<boolean> {
  const method = req.method || 'GET'
  const parts = url.pathname.split('/').filter(Boolean) // ['api', ...]

  if (parts[0] !== 'api') return false

  if (method === 'GET' && parts[1] === 'health') {
    sendJson(res, 200, {
      ok: true,
      driver: process.env.BRAIN_DRIVER || 'openrouter',
      harness: process.env.HARNESS || null,
      openrouterKey: !!process.env.OPENROUTER_API_KEY,
    })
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
    const item = await approveDraft(parts[2])
    sendJson(res, 200, { item })
    return true
  }

  if (method === 'POST' && parts[1] === 'intake' && parts.length === 4 && parts[3] === 'discard') {
    await discardDraft(parts[2])
    sendJson(res, 200, { ok: true })
    return true
  }

  if (method === 'POST' && parts[1] === 'brief' && parts[2] === 'directions') {
    const body = await readJsonBody(req)
    const context = String(body.context ?? '')
    const [items, profile, tasteNote] = await Promise.all([listItems(), readProfile(), readTasteNote()])
    if (!items.length) {
      sendJson(res, 400, { error: 'Your Closet is empty. Add a piece in Intake first.' })
      return true
    }
    const b = await getBrain()
    const result = await b.generateDirections({ context, profile, tasteNote, items })
    const brief: Brief = {
      date: today(),
      context,
      greeting: result.greeting,
      directions: result.directions,
      outfits: [],
      chosenOutfitId: null,
    }
    await writeBrief(brief)
    sendJson(res, 200, { brief })
    return true
  }

  if (method === 'POST' && parts[1] === 'brief' && parts[2] === 'more') {
    const body = await readJsonBody(req)
    const context = String(body.context ?? '')
    const existing = await readBrief()
    const [items, profile, tasteNote] = await Promise.all([listItems(), readProfile(), readTasteNote()])
    const b = await getBrain()
    const result = await b.generateDirections({
      context,
      profile,
      tasteNote,
      items,
      previous: existing?.directions ?? [],
    })
    const fresh = result.directions[0]
    if (!fresh) throw new Error('Narvis had no new direction to add.')
    const direction: Direction = { ...fresh, title: fresh.title, line: fresh.line }
    sendJson(res, 200, { direction })
    return true
  }

  if (method === 'PUT' && parts[1] === 'brief' && parts.length === 2) {
    const body = await readJsonBody(req)
    const brief = body.brief as Brief | undefined
    if (!brief || !Array.isArray(brief.directions) || !Array.isArray(brief.outfits)) throw new Error('Invalid brief.')
    brief.date = brief.date || today()
    await writeBrief(brief)
    sendJson(res, 200, { brief })
    return true
  }

  if (method === 'POST' && parts[1] === 'brief' && parts[2] === 'outfits') {
    const body = await readJsonBody(req)
    const context = body.context === undefined ? null : String(body.context ?? '')
    const existing = (await readBrief()) ?? {
      date: today(),
      context: '',
      greeting: 'Good morning.',
      directions: [],
      outfits: [],
    }
    const [items, profile, tasteNote] = await Promise.all([listItems(), readProfile(), readTasteNote()])
    if (!items.length) throw new Error('Your Closet is empty. Add a piece in Intake first.')
    if (!existing.directions.length) throw new Error('There are no style directions to build from.')
    const b = await getBrain()
    let brief: Brief = {
      ...existing,
      date: today(),
      context: context === null ? existing.context : context,
      outfits: [],
      chosenOutfitId: null,
    }
    await writeBrief(brief)
    sseStart(res)
    for (const direction of brief.directions) {
      try {
        const outfit = await b.generateOutfit({ direction, context: brief.context, profile, tasteNote, items })
        brief = { ...brief, outfits: [...brief.outfits, outfit] }
        await writeBrief(brief)
        sseSend(res, { type: 'outfit', outfit, brief })
      } catch (err) {
        sseSend(res, { type: 'outfit_error', direction, error: (err as Error).message })
      }
    }
    sseSend(res, { type: 'done', brief })
    res.end()
    return true
  }

  if (method === 'POST' && parts[1] === 'chat' && parts.length === 2) {
    const body = await readJsonBody(req)
    const text = String(body.message ?? '').trim()
    if (!text) throw new Error('Say something first.')
    const [items, profile, tasteNote] = await Promise.all([listItems(), readProfile(), readTasteNote()])
    const chat = await readChat()
    chat.messages.push({ role: 'user', text })
    const brief = await readBrief()
    const b = await getBrain()
    sseStart(res)
    try {
      let assistant = ''
      assistant = await b.chat({
        messages: chat.messages,
        brief,
        items,
        profile,
        tasteNote,
        tools: {
          items,
          brief,
          saveBrief: async (next) => {
            await writeBrief(next)
          },
          onBrief: () => {},
        },
        onEvent: (event) => {
          sseSend(res, event)
        },
      })
      chat.messages.push({ role: 'assistant', text: assistant })
      await writeChat(chat)
      sseSend(res, { type: 'done', assistant, chat })
    } catch (err) {
      chat.messages.pop()
      sseSend(res, { type: 'error', error: (err as Error).message })
    }
    res.end()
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
      const status = /not found/i.test(message) ? 404 : /missing|invalid|empty|first|no style|too large/i.test(message) ? 400 : 500
      sendJson(res, status, { error: message })
    }
  }
})

ensureVault()
server.listen(PORT, HOST, () => {
  console.log(`N local server on http://${HOST}:${PORT} (driver: ${process.env.BRAIN_DRIVER || 'openrouter'})`)
})
