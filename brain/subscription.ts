import type { Brain, PromptSet } from './types.ts'

/**
 * Subscription driver — drives Claude Code, Antigravity (`agy`) or OpenCode
 * using the account the person already signed into. Selected with HARNESS in .env.
 *
 * Implementation is in progress; OpenRouter is the test path.
 */
export async function makeSubscriptionBrain(_prompts: PromptSet): Promise<Brain> {
  const harness = (process.env.HARNESS || 'opencode').toLowerCase()
  throw new Error(
    `The subscription driver (${harness}) is not wired yet. Set BRAIN_DRIVER=openrouter in .env for now.`,
  )
}
