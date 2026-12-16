import { makeAgentMethods, type ModelConfig } from './agent.ts'
import { buildDescribeMessages, buildDetectMessages, parseDescription, parseDetectResult, readError } from './describe.ts'
import { makeOpenRouterBrain } from './openrouter.ts'
import type { Brain, PromptSet } from './types.ts'

/**
 * OpenCode Go driver: prose, tool calls, the item fixer and the intake
 * description run on the person's OpenCode Go key through its
 * OpenAI-compatible chat-completions endpoint (Muse Spark by default).
 * Image cleanup stays on OpenRouter.
 */

function apiKey(): string {
  const key = process.env.OPENCODE_API_KEY || process.env.OPENCODE_GO_API_KEY
  if (!key) throw new Error('OPENCODE_API_KEY is missing from .env.')
  return key
}

function baseUrl(): string {
  return (process.env.OPENCODE_BASE_URL || 'https://opencode.ai/zen/go/v1').replace(/\/+$/, '')
}

function model(): string {
  return process.env.OPENCODE_MODEL || 'muse-spark-1.3-contributor'
}

function reasoningEffort(): string {
  return (process.env.OPENCODE_REASONING_EFFORT ?? 'low').trim()
}

function opencodeConfig(session: string): ModelConfig {
  const effort = reasoningEffort()
  return {
    label: 'OpenCode Go',
    baseUrl: baseUrl(),
    apiKey: apiKey(),
    model: model(),
    headers: {
      'User-Agent': 'n-local/0.1',
      'x-opencode-client': 'n-local',
      'x-opencode-session': session,
    },
    body: effort && effort !== 'off' ? { reasoning_effort: effort } : {},
  }
}

export function makeOpencodeBrain(prompts: PromptSet): Brain {
  const images = makeOpenRouterBrain(prompts)

  async function visionText(messages: unknown[]): Promise<string> {
    const cfg = opencodeConfig('n-intake')
    const res = await fetch(`${cfg.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cfg.apiKey}`,
        'Content-Type': 'application/json',
        ...(cfg.headers ?? {}),
      },
      body: JSON.stringify({
        ...(cfg.body ?? {}),
        model: cfg.model,
        messages,
        stream: false,
      }),
    })
    if (!res.ok) throw new Error(`${cfg.label} failed (${res.status}): ${await readError(res)}`)
    const body = (await res.json()) as { choices?: { message?: { content?: string | null } }[] }
    const raw = body.choices?.[0]?.message?.content
    return typeof raw === 'string' ? raw : ''
  }

  return {
    driver: 'opencode',
    ...makeAgentMethods(prompts, (session) => opencodeConfig(session)),

    async describeItem(input) {
      return parseDescription(await visionText(buildDescribeMessages(prompts, input)))
    },

    async detectItems(input) {
      return parseDetectResult(await visionText(buildDetectMessages(prompts, input)))
    },

    cleanupImage: images.cleanupImage,
  }
}
