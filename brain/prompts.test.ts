import test from 'node:test'
import assert from 'node:assert/strict'
import { executeTool, FIX_TOOL_SCHEMAS, parseItemPatch, TOOL_SCHEMAS } from './tools.ts'
import { loadPrompts } from './prompts.ts'
import type { Brief, Item } from '../vault/store.ts'

const items: Item[] = [
  {
    id: 'hoodie-black',
    label: 'Sun-faded black hoodie',
    category: 'Tops',
    color: '#35332f',
    colorName: 'Washed black',
    spec: { fit: 'Boxy', fabric: 'Heavy cotton', color: 'Washed black', vibe: 'Worn in' },
    createdAt: '2026-01-01T00:00:00.000Z',
    photos: { raw: 'raw.jpg', cleaned: 'cleaned.png' },
  },
  {
    id: 'jeans-wash',
    label: 'Washed straight jeans',
    category: 'Bottoms',
    color: '#5d7391',
    colorName: 'Faded indigo',
    spec: { fit: 'Straight', fabric: 'Rigid denim', color: 'Indigo', vibe: 'Soft' },
    createdAt: '2026-01-01T00:00:00.000Z',
    photos: { raw: 'raw.jpg', cleaned: 'cleaned.png' },
  },
  {
    id: 'chore-navy',
    label: 'Navy chore jacket',
    category: 'Outerwear',
    color: '#2f3a55',
    colorName: 'Ink navy',
    spec: { fit: 'Square', fabric: 'Cotton drill', color: 'Ink navy', vibe: 'Workwear' },
    createdAt: '2026-01-01T00:00:00.000Z',
    photos: { raw: 'raw.jpg', cleaned: 'cleaned.png' },
  },
]

function emptyBrief(): Brief {
  return { date: '2026-12-16', context: '', directions: [], outfits: [], chosenOutfitId: null }
}

test('all five approved prompts load and are non-empty', async () => {
  const prompts = await loadPrompts()
  for (const key of ['narvis', 'dailyBrief', 'itemFix', 'itemDescription', 'imageCleanup'] as const) {
    assert.ok(prompts[key].length > 40, `${key} should not be empty`)
  }
})

test('tool schemas expose the agentic brief tools and the fixer tool', () => {
  assert.deepEqual(
    TOOL_SCHEMAS.map((t) => t.function.name).sort(),
    ['generate_directions', 'generate_outfit', 'get_brief', 'get_item', 'list_closet', 'swap_outfit_item'],
  )
  assert.deepEqual(
    FIX_TOOL_SCHEMAS.map((t) => t.function.name),
    ['update_item_fields'],
  )
})

test('generate_directions saves five directions and returns a directions part', async () => {
  let saved: Brief | null = null
  const directions = Array.from({ length: 5 }, (_, i) => ({ title: `Direction ${i + 1}`, line: `Line ${i + 1}.` }))
  const exec = await executeTool('generate_directions', { directions }, { items, brief: emptyBrief(), saveBrief: async (b) => void (saved = b) })
  assert.equal(exec.ok, true)
  assert.ok(saved)
  assert.equal(saved!.directions.length, 5)
  assert.deepEqual(exec.part, { type: 'directions', directionIds: saved!.directions.map((d) => d.id) })

  const bad = await executeTool('generate_directions', { directions: directions.slice(0, 3) }, { items, brief: emptyBrief() })
  assert.equal(bad.ok, false)
  assert.match(JSON.stringify(bad.result), /exactly five/)
})

test('generate_outfit accepts real items and rejects invented ones', async () => {
  let saved: Brief | null = null
  const ok = await executeTool(
    'generate_outfit',
    { title: 'Quiet morning', itemIds: ['hoodie-black', 'jeans-wash'] },
    { items, brief: emptyBrief(), saveBrief: async (b) => void (saved = b) },
  )
  assert.equal(ok.ok, true)
  assert.ok(saved)
  assert.deepEqual(saved!.outfits[0].items, ['hoodie-black', 'jeans-wash'])
  assert.deepEqual(ok.part, { type: 'outfit', outfitId: saved!.outfits[0].id })

  const bad = await executeTool('generate_outfit', { title: 'Ghost fit', itemIds: ['invented-coat'] }, { items, brief: emptyBrief() })
  assert.equal(bad.ok, false)
  assert.match(JSON.stringify(bad.result), /not approved Closet items/)
})

test('swap_outfit_item swaps one real piece and saves the brief', async () => {
  const brief: Brief = {
    ...emptyBrief(),
    outfits: [{ id: 'o1', title: 'Quiet', items: ['hoodie-black', 'jeans-wash'] }],
  }
  let saved: Brief | null = null
  const exec = await executeTool(
    'swap_outfit_item',
    { outfitId: 'o1', replaceItemId: 'hoodie-black', replacementItemId: 'chore-navy' },
    { items, brief, saveBrief: async (b) => void (saved = b) },
  )
  assert.equal(exec.ok, true)
  assert.ok(saved)
  assert.deepEqual(saved!.outfits[0].items, ['chore-navy', 'jeans-wash'])
})

test('swap_outfit_item rejects invented items and missing outfits', async () => {
  const brief: Brief = {
    ...emptyBrief(),
    outfits: [{ id: 'o1', title: 'Quiet', items: ['hoodie-black'] }],
  }
  const badItem = await executeTool(
    'swap_outfit_item',
    { outfitId: 'o1', replaceItemId: 'hoodie-black', replacementItemId: 'invented-coat' },
    { items, brief },
  )
  assert.equal(badItem.ok, false)
  assert.match(JSON.stringify(badItem.result), /not an approved Closet item/)
  const badOutfit = await executeTool(
    'swap_outfit_item',
    { outfitId: 'nope', replaceItemId: 'hoodie-black', replacementItemId: 'chore-navy' },
    { items, brief },
  )
  assert.equal(badOutfit.ok, false)
})

test('parseItemPatch validates partial fixes', () => {
  const partial = parseItemPatch({ colorName: 'Ink navy', color: '#2F3A55', spec: { color: 'Deep ink navy' } })
  assert.equal(partial.error, undefined)
  assert.deepEqual(partial.patch, { colorName: 'Ink navy', color: '#2f3a55', spec: { color: 'Deep ink navy' } })

  assert.match(parseItemPatch({ color: 'navy' }).error ?? '', /hex/)
  assert.match(parseItemPatch({ category: 'Hats' }).error ?? '', /Category must be/)
  assert.match(parseItemPatch({}).error ?? '', /No fields/)
  assert.match(parseItemPatch({ label: '   ' }).error ?? '', /label cannot be empty/)
})
