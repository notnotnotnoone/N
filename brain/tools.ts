import { randomUUID } from 'node:crypto'
import {
  CATEGORIES,
  getDraft,
  getItem,
  mediaUrl,
  updateDraft,
  updateItem,
  type Brief,
  type Category,
  type Direction,
  type Draft,
  type Item,
  type ItemPatch,
  type Outfit,
  type Spec,
} from '../vault/store.ts'
import type { ToolContext, ToolExecution } from './types.ts'

export interface ToolSchema {
  type: 'function'
  function: {
    name: string
    description: string
    parameters: Record<string, unknown>
  }
}

const newId = (prefix: string) => `${prefix}-${randomUUID().slice(0, 8)}`

export const TOOL_SCHEMAS: ToolSchema[] = [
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
      description: 'Read one Closet item in full: short label, category, color and the four tailor notes. Use it to check the vivid details of a promising piece.',
      parameters: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'The item id from the Closet.' },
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
      description: "Read today's Daily Brief: the person's note about today, the directions on screen (and which was chosen), and the numbered outfits with their items and whether one is being worn today.",
      parameters: { type: 'object', properties: {}, additionalProperties: false },
    },
  },
  {
    type: 'function',
    function: {
      name: 'generate_directions',
      description: 'Put clickable style directions on screen right here in your reply. Each direction is a short title and one concrete line about its mood or angle. Offer as many genuinely distinct directions as the Closet and moment actually support (typically 2–5); cards appear as soon as you call it.',
      parameters: {
        type: 'object',
        properties: {
          directions: {
            type: 'array',
            description: 'Genuinely different directions for today, grounded in real Closet items and the person\'s context. Only include as many as the Closet honestly supports.',
            items: {
              type: 'object',
              properties: {
                title: { type: 'string', description: 'Short scannable name for the direction.' },
                line: { type: 'string', description: 'One concrete line about the mood, angle or point of view.' },
              },
              required: ['title', 'line'],
              additionalProperties: false,
            },
          },
        },
        required: ['directions'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'generate_outfit',
      description: 'Build one real outfit from approved Closet items and show its card on screen right here in your reply. Call it once per outfit you want to present, then talk about why it works in prose. Every item id must already exist in the Closet.',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'Short name for the outfit.' },
          itemIds: {
            type: 'array',
            description: 'Ids of the approved Closet items that make up this outfit.',
            items: { type: 'string' },
          },
        },
        required: ['title', 'itemIds'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'swap_outfit_item',
      description: 'Swap one piece in an outfit on screen for another approved Closet item. The outfit card updates in place.',
      parameters: {
        type: 'object',
        properties: {
          outfitId: { type: 'string', description: 'The outfit id from get_brief or from your previous generate_outfit result.' },
          replaceItemId: { type: 'string', description: 'The item id currently in the outfit to remove.' },
          replacementItemId: { type: 'string', description: 'The approved Closet item id to put in its place.' },
        },
        required: ['outfitId', 'replaceItemId', 'replacementItemId'],
        additionalProperties: false,
      },
    },
  },
]

export const FIX_TOOL_SCHEMAS: ToolSchema[] = [
  {
    type: 'function',
    function: {
      name: 'update_item_fields',
      description: 'Patch the catalogue fields of the piece being discussed. Send only the fields that should change; everything else stays as it is.',
      parameters: {
        type: 'object',
        properties: {
          label: { type: 'string', description: 'Short scannable label, e.g. "navy v-neck t-shirt".' },
          category: { type: 'string', enum: [...CATEGORIES], description: 'One of Tops, Outerwear, Bottoms, Shoes, Extras.' },
          colorName: { type: 'string', description: 'Plain readable colour name, e.g. "ink navy".' },
          color: { type: 'string', description: 'Close colour swatch as a hex value, e.g. "#2f3a55".' },
          spec: {
            type: 'object',
            description: 'Any tailor notes that should change. Omit notes that are still right.',
            properties: {
              fit: { type: 'string', description: 'Fit and silhouette.' },
              fabric: { type: 'string', description: 'Fabric and weight.' },
              color: { type: 'string', description: 'True colour and finish.' },
              vibe: { type: 'string', description: 'Vibe and condition.' },
            },
            additionalProperties: false,
          },
        },
        additionalProperties: false,
      },
    },
  },
]

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {}
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

async function commitBrief(ctx: ToolContext, next: Brief): Promise<void> {
  ctx.brief = next
  if (ctx.saveBrief) await ctx.saveBrief(next)
  ctx.onBrief?.(next)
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
      const id = asString(args.id)
      const item = ctx.items.find((i) => i.id === id) ?? (await getItem(id))
      if (!item) return { ok: false, result: { error: `No item with id "${id}" in the Closet.` } }
      const photo = item.photos.cleaned ?? item.photos.raw
      return {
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
    }

    if (name === 'get_brief') {
      const labels = new Map(ctx.items.map((i) => [i.id, i.label]))
      return {
        ok: true,
        result: {
          date: ctx.brief.date,
          context: ctx.brief.context || null,
          directions: ctx.brief.directions.map((d) => ({
            id: d.id,
            title: d.title,
            line: d.line,
            chosen: !!d.picked,
          })),
          outfits: ctx.brief.outfits.map((o, index) => ({
            number: index + 1,
            id: o.id,
            title: o.title,
            items: o.items.map((itemId) => ({ id: itemId, label: labels.get(itemId) ?? itemId })),
            wearingToday: ctx.brief.chosenOutfitId === o.id,
          })),
        },
      }
    }

    if (name === 'generate_directions') {
      const rawList = Array.isArray(args.directions) ? args.directions : []
      const directions: Direction[] = []
      for (const entry of rawList) {
        const r = asRecord(entry)
        const title = asString(r.title)
        const line = asString(r.line)
        if (title && line) directions.push({ id: newId('dir'), title, line })
      }
      if (directions.length < 1) {
        return {
          ok: false,
          result: { error: 'Provide at least one complete direction (title and line).' },
        }
      }
      const next: Brief = { ...ctx.brief, directions: [...ctx.brief.directions, ...directions] }
      await commitBrief(ctx, next)
      return {
        ok: true,
        result: { created: directions },
        part: { type: 'directions', directionIds: directions.map((d) => d.id) },
      }
    }

    if (name === 'generate_outfit') {
      const title = asString(args.title)
      const rawIds = Array.isArray(args.itemIds) ? args.itemIds : []
      const valid = new Map(ctx.items.map((i) => [i.id, i]))
      const ids = [...new Set(rawIds.map((x) => String(x)))].filter((id) => valid.has(id))
      const rejected = rawIds.map((x) => String(x)).filter((id) => !valid.has(id))
      if (!title) return { ok: false, result: { error: 'An outfit needs a short title.' } }
      if (rejected.length) {
        return {
          ok: false,
          result: { error: `These ids are not approved Closet items: ${rejected.join(', ')}. Use real item ids only.` },
        }
      }
      if (!ids.length) return { ok: false, result: { error: 'An outfit needs at least one approved Closet item.' } }
      const outfit: Outfit = { id: newId('outfit'), title, items: ids }
      const next: Brief = { ...ctx.brief, outfits: [...ctx.brief.outfits, outfit] }
      await commitBrief(ctx, next)
      const number = next.outfits.length
      return {
        ok: true,
        result: {
          created: {
            number,
            outfit,
            pieces: ids.map((id) => ({ id, label: valid.get(id)!.label })),
          },
        },
        part: { type: 'outfit', outfitId: outfit.id },
      }
    }

    if (name === 'swap_outfit_item') {
      const outfitId = asString(args.outfitId)
      const replaceItemId = asString(args.replaceItemId)
      const replacementItemId = asString(args.replacementItemId)
      const outfit = ctx.brief.outfits.find((o) => o.id === outfitId)
      if (!outfit) return { ok: false, result: { error: `No outfit with id "${outfitId}" on screen.` } }
      if (!outfit.items.includes(replaceItemId)) {
        return { ok: false, result: { error: `Item "${replaceItemId}" is not in outfit "${outfitId}".` } }
      }
      const replacement = ctx.items.find((i) => i.id === replacementItemId)
      if (!replacement) {
        return { ok: false, result: { error: `Item "${replacementItemId}" is not an approved Closet item.` } }
      }
      if (replacementItemId === replaceItemId) {
        return { ok: false, result: { error: 'That item is already in the outfit.' } }
      }
      const next: Brief = {
        ...ctx.brief,
        outfits: ctx.brief.outfits.map((o) =>
          o.id !== outfitId ? o : { ...o, items: o.items.map((id) => (id === replaceItemId ? replacementItemId : id)) },
        ),
      }
      await commitBrief(ctx, next)
      const updated = next.outfits.find((o) => o.id === outfitId)
      return {
        ok: true,
        result: {
          swapped: true,
          outfit: updated,
          replaced: { id: replaceItemId, label: ctx.items.find((i) => i.id === replaceItemId)?.label ?? replaceItemId },
          added: { id: replacement.id, label: replacement.label },
        },
      }
    }

    return { ok: false, result: { error: `Unknown tool: ${name}` } }
  } catch (err) {
    return { ok: false, result: { error: (err as Error).message } }
  }
}

export interface FixToolContext {
  kind: 'items' | 'intake'
  id: string
}

const SPEC_KEYS: (keyof Spec)[] = ['fit', 'fabric', 'color', 'vibe']

export function parseItemPatch(rawArgs: unknown): { patch?: ItemPatch; error?: string } {
  const args = asRecord(rawArgs)
  const patch: ItemPatch = {}
  let count = 0

  if (args.label !== undefined) {
    const label = asString(args.label)
    if (!label) return { error: 'The label cannot be empty.' }
    patch.label = label
    count++
  }
  if (args.category !== undefined) {
    const category = asString(args.category)
    if (!CATEGORIES.includes(category as Category)) {
      return { error: `Category must be one of: ${CATEGORIES.join(', ')}.` }
    }
    patch.category = category as Category
    count++
  }
  if (args.colorName !== undefined) {
    const colorName = asString(args.colorName)
    if (!colorName) return { error: 'The colour name cannot be empty.' }
    patch.colorName = colorName
    count++
  }
  if (args.color !== undefined) {
    const color = asString(args.color).toLowerCase()
    if (!/^#[0-9a-f]{6}$/.test(color)) return { error: 'The swatch colour must be a hex value like "#2f3a55".' }
    patch.color = color
    count++
  }
  if (args.spec !== undefined) {
    const rawSpec = asRecord(args.spec)
    const spec: Partial<Spec> = {}
    for (const key of SPEC_KEYS) {
      if (rawSpec[key] === undefined) continue
      const value = asString(rawSpec[key])
      if (!value) return { error: `The ${key} note cannot be empty.` }
      spec[key] = value
      count++
    }
    if (Object.keys(spec).length) patch.spec = spec
  }
  if (!count) return { error: 'No fields were sent to change. Provide at least one field to update.' }
  return { patch }
}

export async function executeFixTool(name: string, rawArgs: unknown, ctx: FixToolContext): Promise<ToolExecution> {
  try {
    if (name !== 'update_item_fields') return { ok: false, result: { error: `Unknown tool: ${name}` } }
    const parsed = parseItemPatch(rawArgs)
    if (!parsed.patch) return { ok: false, result: { error: parsed.error } }
    const patch = parsed.patch

    if (ctx.kind === 'items') {
      const updated = await updateItem(ctx.id, patch)
      return {
        ok: true,
        result: {
          updated: true,
          item: {
            id: updated.id,
            label: updated.label,
            category: updated.category,
            colorName: updated.colorName,
            color: updated.color,
            spec: updated.spec,
          },
        },
      }
    }

    const current = await getDraft(ctx.id)
    if (!current) return { ok: false, result: { error: `Draft not found: ${ctx.id}` } }
    const updated: Draft = await updateDraft(ctx.id, {
      ...patch,
      spec: { ...current.spec, ...(patch.spec ?? {}) },
    })
    return {
      ok: true,
      result: {
        updated: true,
        item: {
          id: updated.id,
          label: updated.label,
          category: updated.category,
          colorName: updated.colorName,
          color: updated.color,
          spec: updated.spec,
        },
      },
    }
  } catch (err) {
    return { ok: false, result: { error: (err as Error).message } }
  }
}
