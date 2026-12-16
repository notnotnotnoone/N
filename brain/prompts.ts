import fsp from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { PromptSet } from './types.ts'

const HERE = path.dirname(fileURLToPath(import.meta.url))

function promptsDir(): string {
  return process.env.PROMPTS_DIR ? path.resolve(process.env.PROMPTS_DIR) : path.resolve(HERE, '..', 'prompts')
}

async function readPrompt(name: string): Promise<string> {
  const file = path.join(promptsDir(), name)
  try {
    const text = (await fsp.readFile(file, 'utf8')).trim()
    if (!text) throw new Error('empty file')
    return text
  } catch (err) {
    throw new Error(`Prompt "${name}" could not be loaded from /prompts: ${(err as Error).message}`)
  }
}

export async function loadPrompts(): Promise<PromptSet> {
  const [narvis, directions, outfits, freeformCat, itemDescription, imageCleanup] = await Promise.all([
    readPrompt('narvis.md'),
    readPrompt('daily-brief-directions.md'),
    readPrompt('daily-brief-outfits.md'),
    readPrompt('freeform-cat.md'),
    readPrompt('item-description.md'),
    readPrompt('image-cleanup.md'),
  ])
  return { narvis, directions, outfits, freeformCat, itemDescription, imageCleanup }
}
