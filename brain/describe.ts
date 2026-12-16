import { CATEGORIES, type Category, type ItemDescription } from '../vault/store.ts'
import { dataUrl } from './agent.ts'
import type { PromptSet } from './types.ts'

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
