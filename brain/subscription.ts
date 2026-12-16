import type { Brain, PromptSet } from './types.ts'

/**
 * Subscription driver — drives Claude Code, Antigravity (`agy`) or OpenCode
 * through the account the person already signed into. Selected with HARNESS in .env.
 *
 * Still a stub: for now the agent runs on OpenCode Go's OpenAI-compatible key
 * (BRAIN_DRIVER=opencode) or the OpenRouter test path (BRAIN_DRIVER=openrouter).
 */
export async function makeSubscriptionBrain(_prompts: PromptSet): Promise<Brain> {
  const harness = (process.env.HARNESS || 'opencode').toLowerCase()
  throw new Error(
    `The ${harness} subscription harness is not wired yet. Use BRAIN_DRIVER=opencode (OpenCode Go key) or BRAIN_DRIVER=openrouter in .env.`,
  )
}
