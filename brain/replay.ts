import type { AssistantPart, Item, ItemDescription } from '../vault/store.ts'
import { executeFixTool, executeTool } from './tools.ts'
import type { Brain, FixInput, FixResult, ThreadInput, ThreadResult } from './types.ts'

export type ReplaySpeed = 'instant' | 'fast' | 'realistic'
export type ReplayScenario = 'normal' | 'slow-early-click' | 'refusal' | 'error'

export interface ReplayConfig {
  speed: ReplaySpeed
  scenario: ReplayScenario
}

const SPEED_MS: Record<ReplaySpeed, number> = {
  instant: 0,
  fast: 18,
  realistic: 48,
}

const sleep = (ms: number) => (ms > 0 ? new Promise<void>((r) => setTimeout(r, ms)) : Promise.resolve())

async function streamText(
  text: string,
  ms: number,
  onEvent: ThreadInput['onEvent'],
  fresh = false,
): Promise<string> {
  const words = text.split(/(\s+)/)
  let first = fresh
  for (const w of words) {
    if (!w) continue
    onEvent({ type: 'text', text: w, ...(first ? { fresh: true } : {}) })
    first = false
    if (ms > 0) await sleep(ms)
  }
  return text
}

function pickOutfitItems(items: Item[], offset: number): string[] {
  const byCat = new Map<string, Item[]>()
  for (const item of items) {
    const list = byCat.get(item.category) ?? []
    list.push(item)
    byCat.set(item.category, list)
  }
  const picked: string[] = []
  for (const cat of ['Tops', 'Outerwear', 'Bottoms', 'Shoes', 'Extras']) {
    const list = byCat.get(cat)
    if (list && list.length > 0) picked.push(list[offset % list.length].id)
  }
  if (picked.length === 0) return items.slice(0, 3).map((i) => i.id)
  return picked
}

export function makeReplayBrain(getConfig: () => ReplayConfig): Brain {
  return {
    driver: 'replay',

    async thread(input: ThreadInput): Promise<ThreadResult> {
      const cfg = getConfig()
      const ms = SPEED_MS[cfg.speed]
      const tools: string[] = []
      const parts: AssistantPart[] = []
      let fullText = ''

      const appendText = async (chunk: string, fresh = false) => {
        const streamed = await streamText(chunk, ms, input.onEvent, fresh)
        fullText += streamed
        const last = parts[parts.length - 1]
        if (last && last.type === 'text') last.text += streamed
        else parts.push({ type: 'text', text: streamed })
      }

      if (cfg.scenario === 'error') {
        await appendText('Looking at your closet now—', true)
        await sleep(Math.max(ms, 80))
        throw new Error('Replay simulated stream error: connection interrupted.')
      }

      if (input.brief.directions.length === 0) {
        input.onEvent({ type: 'tool', tool: 'list_closet', status: 'start' })
        await sleep(ms * 3)
        await executeTool('list_closet', {}, input.tools)
        tools.push('list_closet')
        input.onEvent({ type: 'tool', tool: 'list_closet', status: 'done' })

        const count = input.items.length
        const intro =
          count > 0
            ? `Morning. I checked your closet (${count} ${count === 1 ? 'piece' : 'pieces'} ready) — here are five directions we can take today:\n\n`
            : 'Morning. Your closet is currently empty, so these directions are placeholders until you drop in a few test pieces:\n\n'
        await appendText(intro, true)

        input.onEvent({ type: 'tool', tool: 'generate_directions', status: 'start' })
        await sleep(ms * 3)
        const dirArgs = {
          directions: [
            { title: 'Quiet Monochrome', line: 'Clean tonal layers with zero visual noise.' },
            { title: 'Relaxed Tailoring', line: 'Soft structure that feels effortless all day.' },
            { title: 'Warm Texture', line: 'Knitwear and matte fabrics balanced together.' },
            { title: 'Sharp & Minimal', line: 'Crisp proportions with one subtle anchor.' },
            { title: 'Easy Errands', line: 'Unfussy, comfortable, and put-together.' },
          ],
        }
        const exec = await executeTool('generate_directions', dirArgs, input.tools)
        tools.push('generate_directions')
        input.onEvent({ type: 'tool', tool: 'generate_directions', status: 'done' })
        if (exec.part) {
          parts.push(exec.part)
          input.onEvent({ type: 'part', part: exec.part })
        }

        if (cfg.scenario === 'slow-early-click') {
          await appendText('\nTake your time—or click any direction right now while I finish this thought to test early queuing.', true)
          await sleep(1600)
        } else {
          await appendText('\nPick whichever direction fits your mood, and I will pull together two or three outfits.', true)
        }
        return { text: fullText, parts, tools }
      }

      if (input.items.length === 0) {
        await appendText('Your closet has no items yet—upload a few test photos in Intake first, then I can build real outfit stacks.', true)
        return { text: fullText, parts, tools }
      }

      await appendText('Pulling pieces together from your closet now.\n\n', true)
      const titles = ['Tonal Ease', 'Balanced Contrast']
      for (let idx = 0; idx < titles.length; idx++) {
        input.onEvent({ type: 'tool', tool: 'generate_outfit', status: 'start' })
        await sleep(ms * 4)
        const itemIds = pickOutfitItems(input.items, idx)
        const exec = await executeTool('generate_outfit', { title: titles[idx], itemIds }, input.tools)
        tools.push('generate_outfit')
        input.onEvent({ type: 'tool', tool: 'generate_outfit', status: 'done' })
        if (exec.part) {
          parts.push(exec.part)
          input.onEvent({ type: 'part', part: exec.part })
        }
        await appendText(
          idx === 0
            ? '**Tonal Ease** keeps the silhouette calm and cohesive.\n\n'
            : '**Balanced Contrast** gives you a slightly sharper alternative.',
          true,
        )
      }

      return { text: fullText, parts, tools }
    },

    async fixItem(input: FixInput): Promise<FixResult> {
      const cfg = getConfig()
      const ms = SPEED_MS[cfg.speed]
      if (cfg.scenario === 'error') {
        throw new Error('Replay simulated fixer error.')
      }

      input.onEvent({ type: 'tool', tool: 'update_item_fields', status: 'start' })
      await sleep(ms * 3)
      const nextLabel = input.item.label.includes('(Updated)') ? input.item.label : `${input.item.label} (Updated)`
      const exec = await executeFixTool('update_item_fields', { label: nextLabel }, { kind: input.kind, id: input.id })
      input.onEvent({ type: 'tool', tool: 'update_item_fields', status: 'done' })

      const text = await streamText(`Updated this piece's label to **${nextLabel}** in Replay mode.`, ms, input.onEvent, true)
      return {
        text,
        tools: ['update_item_fields'],
        item: exec.ok ? ((exec.result as { item?: FixResult['item'] })?.item ?? input.item) : input.item,
      }
    },

    async describeItem(): Promise<ItemDescription> {
      const cfg = getConfig()
      if (cfg.scenario === 'refusal') {
        return {
          notGarment: true,
          reason: 'Replay mode: simulated non-garment refusal.',
          label: '',
          category: 'Tops',
          color: '#7a7a7a',
          colorName: 'Slate',
          spec: { fit: '', fabric: '', color: '', vibe: '' },
        }
      }
      return {
        label: 'Sample Test Garment',
        category: 'Tops',
        color: '#465466',
        colorName: 'Slate Blue',
        spec: {
          fit: 'Relaxed everyday cut',
          fabric: 'Midweight cotton',
          color: 'Muted slate blue',
          vibe: 'Calm, understated',
        },
      }
    },

    async cleanupImage(input) {
      return { buffer: input.raw, mime: input.rawMime }
    },
  }
}
