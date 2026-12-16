import { makeAgentMethods, type ModelConfig } from './agent.ts'
import { makeOpenRouterBrain } from './openrouter.ts'
import type { Brain, PromptSet } from './types.ts'

/**
 * OpenCode Go driver: prose, tool calls and the item fixer run on the person's
 * OpenCode Go key through its OpenAI-compatible chat-completions endpoint.
 * Intake photos (cleanup + vision description) stay on OpenRouter.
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
  return {
    driver: 'opencode',
    ...makeAgentMethods(prompts, (session) => opencodeConfig(session)),
    describeItem: images.describeItem,
    cleanupImage: images.cleanupImage,
  }
}
