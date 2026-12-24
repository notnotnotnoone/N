import fs from 'node:fs'
import fsp from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { randomUUID } from 'node:crypto'

export type Category = 'Tops' | 'Outerwear' | 'Bottoms' | 'Shoes' | 'Extras'
export const CATEGORIES: Category[] = ['Tops', 'Outerwear', 'Bottoms', 'Shoes', 'Extras']

export interface Spec {
  fit: string
  fabric: string
  color: string
  vibe: string
}

export interface Item {
  id: string
  label: string
  category: Category
  color: string
  colorName: string
  spec: Spec
  createdAt: string
  photos: { raw: string; cleaned?: string }
}

export interface Draft extends Item {
  status: 'processing' | 'ready' | 'error' | 'not_clothing'
  error?: string
  originalName?: string
  /** Set when this draft is one piece cut out of a multi-piece Intake photo. */
  split?: { group: string; index: number; total: number }
}

export interface Direction {
  id: string
  title: string
  line: string
  /** True once the person clicked this direction to explore it. */
  picked?: boolean
}

export interface Outfit {
  id: string
  title: string
  items: string[]
}

/** Ordered pieces of one assistant message: prose, then cards, then more prose. */
export type AssistantPart =
  | { type: 'text'; text: string }
  | { type: 'directions'; directionIds: string[] }
  | { type: 'outfit'; outfitId: string }

export interface ChatMessage {
  role: 'user' | 'assistant'
  text: string
  /** Assistant turns keep their ordered parts so cards stay inside the thread. */
  parts?: AssistantPart[]
  /** Tool names used during the turn, for the quiet "steps" disclosure. */
  tools?: string[]
}

export interface Brief {
  date: string
  context: string
  directions: Direction[]
  outfits: Outfit[]
  chosenOutfitId?: string | null
}

export interface Chat {
  date: string
  messages: ChatMessage[]
}

export interface Profile {
  build: string
  contexts: string[]
  antiGoals: string[]
}

export interface ItemDescription {
  /** Set when the photos do not show a single wearable garment. */
  notGarment?: boolean
  reason?: string
  label: string
  category: Category
  color: string
  colorName: string
  spec: Spec
}

export interface ItemPatch {
  label?: string
  category?: Category
  color?: string
  colorName?: string
  spec?: Partial<Spec>
}

const HERE = path.dirname(fileURLToPath(import.meta.url))

export function dataDir(): string {
  return process.env.VAULT_DIR ? path.resolve(process.env.VAULT_DIR) : path.join(HERE, 'data')
}

const SAFE_ID = /^[a-zA-Z0-9_-]{1,90}$/
const SAFE_FILE = /^(item\.json|raw\.(png|jpg|jpeg|webp|gif|heic)|cleaned\.(png|jpg|jpeg|webp))$/

function assertId(id: string): string {
  if (!SAFE_ID.test(id)) throw new Error(`Invalid id: ${id}`)
  return id
}

let dayOffset = 0

export function getDayOffset(): number {
  return dayOffset
}

export function setDayOffset(days: number): number {
  dayOffset = Number.isFinite(days) ? Math.trunc(days) : 0
  return dayOffset
}

export function today(): string {
  const d = new Date()
  if (dayOffset !== 0) d.setDate(d.getDate() + dayOffset)
  return d.toLocaleDateString('en-CA')
}

async function ensureDir(dir: string) {
  await fsp.mkdir(dir, { recursive: true })
}

async function writeJson(file: string, value: unknown) {
  await ensureDir(path.dirname(file))
  const tmp = `${file}.${randomUUID()}.tmp`
  await fsp.writeFile(tmp, JSON.stringify(value, null, 2) + '\n', 'utf8')
  await fsp.rename(tmp, file)
}

async function readJson<T>(file: string): Promise<T | null> {
  try {
    return JSON.parse(await fsp.readFile(file, 'utf8')) as T
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') return null
    throw err
  }
}

export function ensureVault(): void {
  const root = dataDir()
  for (const dir of ['items', 'intake', 'briefs', 'chats']) {
    fs.mkdirSync(path.join(root, dir), { recursive: true })
  }
  const profile = path.join(root, 'profile.json')
  if (!fs.existsSync(profile)) {
    fs.writeFileSync(profile, JSON.stringify({ build: '', contexts: [], antiGoals: [] }, null, 2) + '\n')
  }
  const taste = path.join(root, 'taste-note.md')
  if (!fs.existsSync(taste)) fs.writeFileSync(taste, '')
}

function extFor(mime: string, name: string): string {
  const map: Record<string, string> = {
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/webp': 'webp',
    'image/gif': 'gif',
  }
  if (map[mime.toLowerCase()]) return map[mime.toLowerCase()]
  const ext = path.extname(name).slice(1).toLowerCase()
  return ['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(ext) ? ext : 'jpg'
}

function cleanItem(item: Draft | Item): Item {
  const out: Item = {
    id: item.id,
    label: item.label,
    category: item.category,
    color: item.color,
    colorName: item.colorName,
    spec: item.spec,
    createdAt: item.createdAt,
    photos: item.photos,
  }
  return out
}

export async function createDraft(input: {
  buffer: Buffer
  originalName: string
  mime: string
  split?: Draft['split']
}): Promise<Draft> {
  ensureVault()
  const id = `item-${Date.now().toString(36)}-${randomUUID().slice(0, 6)}`
  const dir = path.join(dataDir(), 'intake', id)
  await ensureDir(dir)
  const ext = extFor(input.mime, input.originalName)
  const raw = `raw.${ext}`
  await fsp.writeFile(path.join(dir, raw), input.buffer)
  const draft: Draft = {
    id,
    label: 'Untitled piece',
    category: 'Extras',
    color: '#b9b0a8',
    colorName: 'Unclassified',
    spec: { fit: '', fabric: '', color: '', vibe: '' },
    createdAt: new Date().toISOString(),
    photos: { raw },
    status: 'processing',
    originalName: input.originalName,
    ...(input.split ? { split: input.split } : {}),
  }
  await writeJson(path.join(dir, 'item.json'), draft)
  return draft
}

/** Replace a processing draft's original photo with a cropped piece. */
export async function replaceDraftRaw(id: string, buffer: Buffer, mime: string): Promise<Draft> {
  const draft = await getDraft(id)
  if (!draft) throw new Error(`Draft not found: ${id}`)
  const safe = assertId(id)
  const dir = path.join(dataDir(), 'intake', safe)
  const raw = `raw.${extFor(mime, 'photo.jpg')}`
  await fsp.writeFile(path.join(dir, raw), buffer)
  if (draft.photos.raw !== raw) {
    await fsp.rm(path.join(dir, draft.photos.raw), { force: true }).catch(() => {})
  }
  return updateDraft(id, { photos: { raw, cleaned: undefined } })
}

export async function getDraft(id: string): Promise<Draft | null> {
  return readJson<Draft>(path.join(dataDir(), 'intake', assertId(id), 'item.json'))
}

export async function listDrafts(): Promise<Draft[]> {
  const root = path.join(dataDir(), 'intake')
  if (!fs.existsSync(root)) return []
  const entries = await fsp.readdir(root, { withFileTypes: true })
  const drafts: Draft[] = []
  for (const e of entries) {
    if (!e.isDirectory()) continue
    const d = await getDraft(e.name)
    if (d) drafts.push(d)
  }
  return drafts.sort((a, b) => a.createdAt.localeCompare(b.createdAt))
}

export async function updateDraft(id: string, patch: Partial<Draft>): Promise<Draft> {
  const current = await getDraft(id)
  if (!current) throw new Error(`Draft not found: ${id}`)
  const next = { ...current, ...patch, id: current.id, photos: { ...current.photos, ...(patch.photos ?? {}) } }
  await writeJson(path.join(dataDir(), 'intake', assertId(id), 'item.json'), next)
  return next
}

export async function saveCleanedPhoto(
  kind: 'items' | 'intake',
  id: string,
  buffer: Buffer,
  mime = 'image/png',
): Promise<Item | Draft> {
  const safe = assertId(id)
  const current = kind === 'intake' ? await getDraft(safe) : await getItem(safe)
  if (!current) throw new Error(`${kind === 'intake' ? 'Draft' : 'Item'} not found: ${id}`)
  const ext = extFor(mime, 'cleaned.png')
  const file = `cleaned.${ext}`
  const dir = path.join(dataDir(), kind, safe)
  await fsp.writeFile(path.join(dir, file), buffer)
  const next = { ...current, photos: { ...current.photos, cleaned: file } }
  await writeJson(path.join(dir, 'item.json'), next)
  return next
}

export async function approveDraft(id: string): Promise<Item> {
  const draft = await getDraft(id)
  if (!draft) throw new Error(`Draft not found: ${id}`)
  const safe = assertId(id)
  const from = path.join(dataDir(), 'intake', safe)
  const to = path.join(dataDir(), 'items', safe)
  if (fs.existsSync(to)) throw new Error(`Item already exists: ${id}`)
  await ensureDir(path.join(dataDir(), 'items'))
  await fsp.rename(from, to)
  const item = cleanItem(draft)
  await writeJson(path.join(to, 'item.json'), item)
  return item
}

export async function discardDraft(id: string): Promise<void> {
  const dir = path.join(dataDir(), 'intake', assertId(id))
  await fsp.rm(dir, { recursive: true, force: true })
}

export async function listItems(): Promise<Item[]> {
  const root = path.join(dataDir(), 'items')
  if (!fs.existsSync(root)) return []
  const entries = await fsp.readdir(root, { withFileTypes: true })
  const items: Item[] = []
  for (const e of entries) {
    if (!e.isDirectory()) continue
    const item = await readJson<Item>(path.join(root, e.name, 'item.json'))
    if (item) items.push(item)
  }
  return items.sort((a, b) => a.createdAt.localeCompare(b.createdAt))
}

export async function getItem(id: string): Promise<Item | null> {
  return readJson<Item>(path.join(dataDir(), 'items', assertId(id), 'item.json'))
}

/** Patch the catalogue fields of one approved item in place. */
export async function updateItem(id: string, patch: ItemPatch): Promise<Item> {
  const current = await getItem(id)
  if (!current) throw new Error(`Item not found: ${id}`)
  const next: Item = {
    ...current,
    ...patch,
    id: current.id,
    createdAt: current.createdAt,
    photos: current.photos,
    spec: { ...current.spec, ...(patch.spec ?? {}) },
  }
  await writeJson(path.join(dataDir(), 'items', assertId(id), 'item.json'), next)
  return next
}

export async function deleteItem(id: string): Promise<void> {
  const dir = path.join(dataDir(), 'items', assertId(id))
  await fsp.rm(dir, { recursive: true, force: true })
}

export async function readProfile(): Promise<Profile> {
  return (await readJson<Profile>(path.join(dataDir(), 'profile.json'))) ?? { build: '', contexts: [], antiGoals: [] }
}

export async function readTasteNote(): Promise<string> {
  try {
    return await fsp.readFile(path.join(dataDir(), 'taste-note.md'), 'utf8')
  } catch {
    return ''
  }
}

function dateFile(dir: string, date: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`Invalid date: ${date}`)
  return path.join(dataDir(), dir, `${date}.json`)
}

interface LegacyBrief extends Partial<Brief> {
  greeting?: string
  outfits?: (Partial<Outfit> & { note?: string })[]
}

function normalizeBrief(raw: LegacyBrief): Brief {
  const directions = Array.isArray(raw.directions)
    ? raw.directions
        .filter((d) => d && typeof d.id === 'string' && typeof d.title === 'string')
        .map((d) => ({
          id: d.id,
          title: d.title,
          line: typeof d.line === 'string' ? d.line : '',
          ...(d.picked ? { picked: true } : {}),
        }))
    : []
  const outfits = Array.isArray(raw.outfits)
    ? raw.outfits
        .filter((o) => o && typeof o.id === 'string')
        .map((o) => ({
          id: o.id as string,
          title: typeof o.title === 'string' ? o.title : 'Outfit',
          items: Array.isArray(o.items) ? o.items.filter((x): x is string => typeof x === 'string') : [],
        }))
    : []
  return {
    date: String(raw.date ?? today()),
    context: typeof raw.context === 'string' ? raw.context : '',
    directions,
    outfits,
    chosenOutfitId: raw.chosenOutfitId ?? null,
  }
}

export async function readBrief(date = today()): Promise<Brief | null> {
  const raw = await readJson<LegacyBrief>(dateFile('briefs', date))
  return raw ? normalizeBrief(raw) : null
}

export async function writeBrief(brief: Brief): Promise<Brief> {
  const clean = normalizeBrief(brief)
  await writeJson(dateFile('briefs', brief.date), clean)
  return clean
}

function normalizeChat(raw: Partial<Chat>, date: string): Chat {
  const messages = Array.isArray(raw.messages)
    ? raw.messages
        .filter((m) => m && (m.role === 'user' || m.role === 'assistant'))
        .map((m) => {
          const base: ChatMessage = { role: m.role, text: typeof m.text === 'string' ? m.text : '' }
          if (Array.isArray(m.parts)) base.parts = m.parts
          if (Array.isArray(m.tools)) base.tools = m.tools.filter((t): t is string => typeof t === 'string')
          return base
        })
    : []
  return { date: typeof raw.date === 'string' ? raw.date : date, messages }
}

export async function readChat(date = today()): Promise<Chat> {
  const raw = await readJson<Partial<Chat>>(dateFile('chats', date))
  return raw ? normalizeChat(raw, date) : { date, messages: [] }
}

export async function writeChat(chat: Chat): Promise<Chat> {
  const clean = normalizeChat(chat, chat.date)
  await writeJson(dateFile('chats', chat.date), clean)
  return clean
}

export function imagePath(kind: 'items' | 'intake', id: string, file: string): string | null {
  try {
    assertId(id)
  } catch {
    return null
  }
  if (!SAFE_FILE.test(file)) return null
  if (!file.startsWith('raw.') && !file.startsWith('cleaned.') && file !== 'item.json') return null
  const p = path.join(dataDir(), kind, id, file)
  return fs.existsSync(p) ? p : null
}

export function mediaUrl(kind: 'items' | 'intake', id: string, file: string): string {
  return `/api/media/${kind}/${id}/${file}`
}

export function rawPhotoFile(item: Item | Draft): string {
  return item.photos.raw
}

export function cleanedPhotoFile(item: Item | Draft): string | undefined {
  return item.photos.cleaned
}

export function isDefaultVault(): boolean {
  return path.resolve(dataDir()) === path.resolve(path.join(HERE, 'data'))
}

async function rmQuiet(target: string) {
  await fsp.rm(target, { recursive: true, force: true })
}

export async function resetTodayState(date = today()): Promise<void> {
  await rmQuiet(dateFile('briefs', date))
  await rmQuiet(dateFile('chats', date))
}

export async function clearVaultData(): Promise<void> {
  if (isDefaultVault()) throw new Error('Refusing to clear the primary vault.')
  const root = dataDir()
  for (const dir of ['items', 'intake', 'briefs', 'chats']) {
    await rmQuiet(path.join(root, dir))
  }
  await rmQuiet(path.join(root, 'profile.json'))
  await rmQuiet(path.join(root, 'taste-note.md'))
  ensureVault()
}

export async function saveDevSeed(seedDir: string): Promise<number> {
  const root = dataDir()
  await rmQuiet(seedDir)
  await ensureDir(seedDir)
  for (const dir of ['items', 'intake']) {
    const src = path.join(root, dir)
    if (fs.existsSync(src)) await fsp.cp(src, path.join(seedDir, dir), { recursive: true })
  }
  for (const file of ['profile.json', 'taste-note.md']) {
    const src = path.join(root, file)
    if (fs.existsSync(src)) await fsp.copyFile(src, path.join(seedDir, file))
  }
  const items = await listItems()
  return items.length
}

export async function restoreDevSeed(seedDir: string): Promise<boolean> {
  if (isDefaultVault()) throw new Error('Refusing to overwrite the primary vault.')
  if (!fs.existsSync(seedDir)) return false
  await clearVaultData()
  const root = dataDir()
  for (const dir of ['items', 'intake']) {
    const src = path.join(seedDir, dir)
    if (fs.existsSync(src)) await fsp.cp(src, path.join(root, dir), { recursive: true })
  }
  for (const file of ['profile.json', 'taste-note.md']) {
    const src = path.join(seedDir, file)
    if (fs.existsSync(src)) await fsp.copyFile(src, path.join(seedDir, file))
  }
  ensureVault()
  return true
}
