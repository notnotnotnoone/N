import fsp from 'node:fs/promises'
import path from 'node:path'
import { getItem, imagePath, mediaUrl } from '../vault/store.ts'
import type { ToolContext, ToolExecution } from './types.ts'

export interface OpenRouterTool {
  type: 'function'
  function: {
    name: string
    description: string
    parameters: Record<string, unknown>
  }
}

export const TOOL_SCHEMAS: OpenRouterTool[] = [
  {
    type: 'function',
    function: {
      name: 'list_closet',
      description: "List every approved item in the person's Closet: id, short label, category, color name.",
      parameters: { type: 'object', properties: {}, additionalProperties: false },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_item',
      description: 'Read one Closet item in full: short label, color, and the four tailor notes. Optionally include its cleaned photo.',
      parameters: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'The item id from the Closet.' },
          includePhoto: { type: 'boolean', description: 'Include the cleaned photo when the visual texture, shade, or drape matters.' },
        },
        required: ['id'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_brief',
      description: "Read today's Daily Brief: directions and the current outfits with their item ids and notes.",
      parameters: { type: 'object', properties: {}, additionalProperties: false },
    },
  },
  {
    type: 'function',
    function: {
      name: 'swap_outfit_item',
      description: 'Swap one piece in one current outfit for another approved Closet item. Rewrite the outfit note to fit the real result.',
      parameters: {
        type: 'object',
        properties: {
          outfitId: { type: 'string', description: 'The outfit id from get_brief.' },
          replaceItemId: { type: 'string', description: 'The item id currently in the outfit to remove.' },
          replacementItemId: { type: 'string', description: 'The approved Closet item id to put in its place.' },
          note: { type: 'string', description: 'The rewritten honest note for the outfit, specific to the real garments after the swap.' },
        },
        required: ['outfitId', 'replaceItemId', 'replacementItemId', 'note'],
        additionalProperties: false,
      },
    },
  },
]

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {}
}

export async function executeTool(name: string, rawArgs: unknown, ctx: ToolContext): Promise<ToolExecution> {
  const args = asRecord(rawArgs)
  try {
    if (name === 'list_closet') {
      return {
        ok: true,
        result: ctx.items.map((i) => ({ id: i.id, label: i.label, category: i.category, color: i.colorName })),
      }
    }

    if (name === 'get_item') {
      const id = String(args.id ?? '')
      const item = ctx.items.find((i) => i.id === id) ?? (await getItem(id))
      if (!item) return { ok: false, result: { error: `No item with id "${id}" in the Closet.` } }
      const photo = item.photos.cleaned ?? item.photos.raw
      const out: ToolExecution = {
        ok: true,
        result: {
          id: item.id,
          label: item.label,
          category: item.category,
          colorName: item.colorName,
          color: item.color,
          photoUrl: mediaUrl('items', item.id, photo),
          spec: item.spec,
        },
      }
      if (args.includePhoto) {
        const file = imagePath('items', item.id, photo)
        if (file) {
          const buf = await fsp.readFile(file)
          out.image = { mime: photo.endsWith('.png') ? 'image/png' : 'image/jpeg', base64: buf.toString('base64') }
        }
      }
      return out
    }

    if (name === 'get_brief') {
      return { ok: true, result: ctx.brief ?? { error: 'No brief has been built yet today.' } }
    }

    if (name === 'swap_outfit_item') {
      if (!ctx.brief) return { ok: false, result: { error: 'There is no current brief to change.' } }
      const outfitId = String(args.outfitId ?? '')
      const replaceItemId = String(args.replaceItemId ?? '')
      const replacementItemId = String(args.replacementItemId ?? '')
      const note = String(args.note ?? '').trim()
      const outfit = ctx.brief.outfits.find((o) => o.id === outfitId)
      if (!outfit) return { ok: false, result: { error: `No outfit with id "${outfitId}" on screen.` } }
      if (!outfit.items.includes(replaceItemId)) {
        return { ok: false, result: { error: `Item "${replaceItemId}" is not in outfit "${outfitId}".` } }
      }
      if (!ctx.items.some((i) => i.id === replacementItemId)) {
        return { ok: false, result: { error: `Item "${replacementItemId}" is not an approved Closet item.` } }
      }
      if (replacementItemId === replaceItemId) {
        return { ok: false, result: { error: 'That item is already in the outfit.' } }
      }
      const oldItem = ctx.items.find((i) => i.id === replaceItemId)
      const newItem = ctx.items.find((i) => i.id === replacementItemId)
      const nextBrief = {
        ...ctx.brief,
        outfits: ctx.brief.outfits.map((o) =>
          o.id !== outfitId
            ? o
            : {
                ...o,
                items: o.items.map((id) => (id === replaceItemId ? replacementItemId : id)),
                note:
                  note ||
                  `Swapped ${newItem?.label ?? replacementItemId} in for ${oldItem?.label ?? replaceItemId}. The old note was built on the old piece, so judge this one on the mirror.`,
              },
        ),
      }
      if (ctx.saveBrief) await ctx.saveBrief(nextBrief)
      ctx.onBrief?.(nextBrief)
      const updated = nextBrief.outfits.find((o) => o.id === outfitId)
      return { ok: true, result: { swapped: true, outfit: updated } }
    }

    return { ok: false, result: { error: `Unknown tool: ${name}` } }
  } catch (err) {
    return { ok: false, result: { error: (err as Error).message } }
  }
}

export function toolResultContent(exec: ToolExecution): string {
  return JSON.stringify(exec.result)
}

export function imagePathForItem(id: string): string | null {
  const dir = imagePath('items', id, 'cleaned.png') ?? null
  return dir ? path.basename(path.dirname(dir)) : null
}
