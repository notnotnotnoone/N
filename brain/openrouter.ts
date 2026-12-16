import type { ItemDescription } from '../vault/store.ts'
import { dataUrl, makeAgentMethods, type ModelConfig } from './agent.ts'
import { buildDescribeMessages, buildDetectMessages, parseDescription, parseDetectResult, readError } from './describe.ts'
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
  return process.env.OPENROUTER_IMAGE_MODEL || 'meta/muse-image'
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

export function makeOpenRouterBrain(prompts: PromptSet): Brain {
  return {
    driver: 'openrouter',
    ...makeAgentMethods(prompts, () => openRouterConfig()),

    async describeItem(input): Promise<ItemDescription> {
      const result = await postJson<{ choices?: { message?: { content?: string | null } }[] }>('/chat/completions', {
        model: visionModel(),
        messages: buildDescribeMessages(prompts, input),
      })
      const raw = result.choices?.[0]?.message?.content
      return parseDescription(typeof raw === 'string' ? raw : '')
    },

    async detectItems(input) {
      const result = await postJson<{ choices?: { message?: { content?: string | null } }[] }>('/chat/completions', {
        model: visionModel(),
        messages: buildDetectMessages(prompts, input),
      })
      const raw = result.choices?.[0]?.message?.content
      return parseDetectResult(typeof raw === 'string' ? raw : '')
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
