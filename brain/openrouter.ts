import { CATEGORIES, type Category, type ItemDescription } from '../vault/store.ts'
import { dataUrl, makeAgentMethods, type ModelConfig } from './agent.ts'
import type { Brain, PromptSet } from './types.ts'

const API = 'https://openrouter.ai/api/v1'

function apiKey(): string {
  const key = process.env.OPENROUTER_API_KEY
  if (!key) throw new Error('OPENROUTER_API_KEY is missing from .env.')
  return key
}

function textModel(): string {
  return process.env.OPENROUTER_TEXT_MODEL || 'google/gemini-2.5-flash-lite'
}

function visionModel(): string {
  return process.env.OPENROUTER_VISION_MODEL || 'google/gemini-2.5-flash-lite'
}

function imageModel(): string {
  return process.env.OPENROUTER_IMAGE_MODEL || 'google/gemini-3.1-flash-lite-image'
}

function openRouterConfig(): ModelConfig {
  return {
    label: 'OpenRouter',
    baseUrl: API,
    apiKey: apiKey(),
    model: textModel(),
    headers: { 'HTTP-Referer': 'http://localhost', 'X-Title': 'N' },
  }
}

async function readError(res: Response): Promise<string> {
  const raw = await res.text().catch(() => '')
  try {
    const body = JSON.parse(raw)
    return body?.error?.message || raw || `HTTP ${res.status}`
  } catch {
    return raw || `HTTP ${res.status}`
  }
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey()}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'http://localhost',
      'X-Title': 'N',
    },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`OpenRouter failed (${res.status}): ${await readError(res)}`)
  return (await res.json()) as T
}

function extractJson(text: string): unknown {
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

function normalizeDescription(parsed: unknown): ItemDescription {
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

export function makeOpenRouterBrain(prompts: PromptSet): Brain {
  return {
    driver: 'openrouter',
    ...makeAgentMethods(prompts, () => openRouterConfig()),

    async describeItem(input): Promise<ItemDescription> {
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
      const result = await postJson<{ choices?: { message?: { content?: string | null } }[] }>('/chat/completions', {
        model: visionModel(),
        messages: [
          { role: 'system', content: prompts.itemDescription },
          { role: 'user', content },
        ],
      })
      const raw = result.choices?.[0]?.message?.content
      return normalizeDescription(extractJson(typeof raw === 'string' ? raw : ''))
    },

    async cleanupImage(input) {
      const result = await postJson<{
        data?: { b64_json?: string; url?: string; media_type?: string }[]
      }>('/images', {
        model: imageModel(),
        prompt: prompts.imageCleanup,
        input_references: [{ type: 'image_url', image_url: { url: dataUrl(input.raw, input.rawMime) } }],
        response_format: 'b64_json',
      })
      const image = result.data?.[0]
      if (!image) throw new Error('OpenRouter returned no cleaned image.')
      const mime = image.media_type || 'image/png'
      if (image.b64_json) return { buffer: Buffer.from(image.b64_json, 'base64'), mime }
      if (image.url) {
        const res = await fetch(image.url)
        if (!res.ok) throw new Error(`Could not download cleaned image (${res.status}).`)
        return { buffer: Buffer.from(await res.arrayBuffer()), mime }
      }
      throw new Error('OpenRouter returned an image without data.')
    },
  }
}
