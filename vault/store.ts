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
  status: 'processing' | 'ready' | 'error'
  error?: string
  originalName?: string
}

export interface Direction {
  id: string
  title: string
  line: string
}

export interface Outfit {
  id: string
  title: string
  items: string[]
  note: string
}

export interface Brief {
  date: string
  context: string
  greeting: string
  directions: Direction[]
  outfits: Outfit[]
  chosenOutfitId?: string | null
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  text: string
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
  label: string
  category: Category
  color: string
  colorName: string
  spec: Spec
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

export function today(): string {
  return new Date().toLocaleDateString('en-CA')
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

export async function createDraft(input: { buffer: Buffer; originalName: string; mime: string }): Promise<Draft> {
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
  }
  await writeJson(path.join(dir, 'item.json'), draft)
  return draft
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

export async function readBrief(date = today()): Promise<Brief | null> {
  return readJson<Brief>(dateFile('briefs', date))
}

export async function writeBrief(brief: Brief): Promise<Brief> {
  await writeJson(dateFile('briefs', brief.date), brief)
  return brief
}

export async function readChat(date = today()): Promise<Chat> {
  return (await readJson<Chat>(dateFile('chats', date))) ?? { date, messages: [] }
}

export async function writeChat(chat: Chat): Promise<Chat> {
  await writeJson(dateFile('chats', chat.date), chat)
  return chat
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
