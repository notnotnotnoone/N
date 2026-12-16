import { CATEGORIES, type Category, type ItemDescription } from '../vault/store.ts'
import { dataUrl } from './agent.ts'
import type { Box, DetectResult, PromptSet } from './types.ts'

/**
 * Shared item-description plumbing for the drivers: the exact messages sent to
 * a vision model and the strict normalisation of its JSON reply. The photo
 * itself is always the person's original image.
 */

export interface DescribeInput {
  raw: Buffer
  rawMime: string
  /** Optional cleaned image; only included when the caller already has one. */
  cleaned?: Buffer
  cleanedMime?: string
}

export type DescribeMessage =
  | { role: 'system'; content: string }
  | { role: 'user'; content: unknown[] }

export function buildDescribeMessages(prompts: PromptSet, input: DescribeInput): DescribeMessage[] {
  const content: unknown[] = [
    { type: 'text', text: input.cleaned ? 'Original photo:' : 'Photo:' },
    { type: 'image_url', image_url: { url: dataUrl(input.raw, input.rawMime) } },
  ]
  if (input.cleaned) {
    content.push(
      { type: 'text', text: 'Cleaned photo:' },
      { type: 'image_url', image_url: { url: dataUrl(input.cleaned, input.cleanedMime || 'image/png') } },
    )
  }
  content.push({
    type: 'text',
    text: 'Return only JSON in this exact shape:\n{"label":"short scannable phrase","category":"Tops|Outerwear|Bottoms|Shoes|Extras","color":"#rrggbb","colorName":"plain color name","spec":{"fit":"...","fabric":"...","color":"...","vibe":"..."}}\nIf the photo does not show a single wearable garment, return only {"notGarment":true,"reason":"one plain sentence about what you see instead"} and no other fields.',
  })
  return [
    { role: 'system', content: prompts.itemDescription },
    { role: 'user', content },
  ]
}

export interface DetectInput {
  raw: Buffer
  rawMime: string
}

export function buildDetectMessages(prompts: PromptSet, input: DetectInput): DescribeMessage[] {
  return [
    { role: 'system', content: prompts.itemDetect },
    {
      role: 'user',
      content: [
        { type: 'text', text: 'Photo:' },
        { type: 'image_url', image_url: { url: dataUrl(input.raw, input.rawMime) } },
      ],
    },
  ]
}

const MAX_DETECTED_BOXES = 12
const MIN_BOX_SIDE = 0.025

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value))
}

function overlapRatio(a: Box, b: Box): number {
  const ix = Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0))
  const iy = Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0))
  const intersection = ix * iy
  if (!intersection) return 0
  const areaA = (a.x1 - a.x0) * (a.y1 - a.y0)
  const areaB = (b.x1 - b.x0) * (b.y1 - b.y0)
  return intersection / Math.min(areaA, areaB)
}

function parseBox(value: unknown): Box | null {
  if (!Array.isArray(value) || value.length !== 4) return null
  const nums = value.map((n) => (typeof n === 'number' ? n : Number(n)))
  if (nums.some((n) => !Number.isFinite(n))) return null
  // Accept 0..1 fractions if the model ignored the 0..1000 instruction.
  const fractional = nums.every((n) => n >= 0 && n <= 1.0001) && nums.some((n) => n > 0 && n < 1)
  let [x0, y0, x1, y1] = nums.map((n) => (fractional ? n : n / 1000))
  if (x1 < x0) [x0, x1] = [x1, x0]
  if (y1 < y0) [y0, y1] = [y1, y0]
  const box: Box = { x0: clamp01(x0), y0: clamp01(y0), x1: clamp01(x1), y1: clamp01(y1) }
  if (box.x1 - box.x0 < MIN_BOX_SIDE || box.y1 - box.y0 < MIN_BOX_SIDE) return null
  return box
}

export function normalizeDetection(parsed: unknown): DetectResult {
  const obj = (parsed ?? {}) as Record<string, unknown>
  if (obj.notGarment === true) {
    const reason = asString(obj.reason, 'That does not look like clothing.')
    return { notGarment: true, reason: reason.charAt(0).toUpperCase() + reason.slice(1) }
  }
  const rawItems = Array.isArray(obj.items) ? obj.items : []
  const boxes: Box[] = []
  for (const entry of rawItems) {
    if (!entry || typeof entry !== 'object') continue
    const box = parseBox((entry as Record<string, unknown>).box)
    if (!box) continue
    if (boxes.some((kept) => overlapRatio(kept, box) > 0.7)) continue
    boxes.push(box)
    if (boxes.length >= MAX_DETECTED_BOXES) break
  }
  if (!boxes.length) {
    return { notGarment: true, reason: 'I could not find a wearable piece in that photo.' }
  }
  boxes.sort((a, b) => Math.round(a.y0 * 10) - Math.round(b.y0 * 10) || a.x0 - b.x0)
  return { boxes }
}

/** Model text -> validated garment boxes (throws a readable error on bad JSON). */
export function parseDetectResult(text: string): DetectResult {
  return normalizeDetection(extractJson(text))
}

export function extractJson(text: string): unknown {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
  try {
    return JSON.parse(cleaned)
  } catch {
    const start = cleaned.indexOf('{')
    const end = cleaned.lastIndexOf('}')
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1))
      } catch {
        // fall through to the readable error
      }
    }
    throw new Error(`The model did not return valid JSON: ${cleaned.slice(0, 180).replace(/\s+/g, ' ')}`)
  }
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback
}

export function normalizeDescription(parsed: unknown): ItemDescription {
  const obj = (parsed ?? {}) as Record<string, unknown>
  if (obj.notGarment === true) {
    const reason = asString(obj.reason, 'That does not look like a single piece of clothing.')
    return {
      notGarment: true,
      reason: reason.charAt(0).toUpperCase() + reason.slice(1),
      label: 'Untitled piece',
      category: 'Extras',
      color: '#b9b0a8',
      colorName: 'Unclassified',
      spec: { fit: '', fabric: '', color: '', vibe: '' },
    }
  }
  const spec = (obj.spec ?? {}) as Record<string, unknown>
  const category = CATEGORIES.includes(obj.category as Category) ? (obj.category as Category) : 'Extras'
  const rawColor = asString(obj.color, '#b9b0a8')
  const color = /^#[0-9a-fA-F]{6}$/.test(rawColor) ? rawColor.toLowerCase() : '#b9b0a8'
  return {
    label: asString(obj.label, 'Untitled piece'),
    category,
    color,
    colorName: asString(obj.colorName, 'Unclassified'),
    spec: {
      fit: asString(spec.fit, 'Not clear from the photo.'),
      fabric: asString(spec.fabric, 'Not clear from the photo.'),
      color: asString(spec.color, 'Not clear from the photo.'),
      vibe: asString(spec.vibe, 'Not clear from the photo.'),
    },
  }
}

/** Model text → validated description (throws a readable error on bad JSON). */
export function parseDescription(text: string): ItemDescription {
  return normalizeDescription(extractJson(text))
}

/** Best-effort human-readable error from a failed model response. */
export async function readError(res: Response): Promise<string> {
  const raw = await res.text().catch(() => '')
  try {
    const body = JSON.parse(raw)
    return body?.error?.message || raw || `HTTP ${res.status}`
  } catch {
    return raw || `HTTP ${res.status}`
  }
}
