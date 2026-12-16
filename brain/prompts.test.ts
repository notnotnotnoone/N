import test from 'node:test'
import assert from 'node:assert/strict'
import { executeTool, TOOL_SCHEMAS } from './tools.ts'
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

test('all six approved prompts load and are non-empty', async () => {
  const prompts = await loadPrompts()
  for (const key of ['narvis', 'directions', 'outfits', 'freeformCat', 'itemDescription', 'imageCleanup'] as const) {
    assert.ok(prompts[key].length > 40, `${key} should not be empty`)
  }
})

test('tool schemas expose the four Spike 1 tools', () => {
  assert.deepEqual(
    TOOL_SCHEMAS.map((t) => t.function.name).sort(),
    ['get_brief', 'get_item', 'list_closet', 'swap_outfit_item'],
  )
})

test('swap_outfit_item swaps one real piece and saves the brief', async () => {
  const brief: Brief = {
    date: '2026-12-16',
    context: '',
    greeting: 'Morning.',
    directions: [{ id: 'd1', title: 'Quiet', line: 'Simple.' }],
    outfits: [{ id: 'o1', title: 'Quiet', items: ['hoodie-black', 'jeans-wash'], note: 'Built on the hoodie.' }],
  }
  let saved: Brief | null = null
  const exec = await executeTool(
    'swap_outfit_item',
    {
      outfitId: 'o1',
      replaceItemId: 'hoodie-black',
      replacementItemId: 'chore-navy',
      note: 'Navy over denim, honest and simple.',
    },
    { items, brief, saveBrief: async (b) => void (saved = b) },
  )
  assert.equal(exec.ok, true)
  assert.ok(saved)
  assert.deepEqual(saved!.outfits[0].items, ['chore-navy', 'jeans-wash'])
  assert.equal(saved!.outfits[0].note, 'Navy over denim, honest and simple.')
})

test('swap_outfit_item rejects invented items and missing outfits', async () => {
  const brief: Brief = {
    date: '2026-12-16',
    context: '',
    greeting: 'Morning.',
    directions: [],
    outfits: [{ id: 'o1', title: 'Quiet', items: ['hoodie-black'], note: 'x' }],
  }
  const badItem = await executeTool(
    'swap_outfit_item',
    { outfitId: 'o1', replaceItemId: 'hoodie-black', replacementItemId: 'invented-coat', note: 'x' },
    { items, brief },
  )
  assert.equal(badItem.ok, false)
  assert.match(JSON.stringify(badItem.result), /not an approved Closet item/)
  const badOutfit = await executeTool(
    'swap_outfit_item',
    { outfitId: 'nope', replaceItemId: 'hoodie-black', replacementItemId: 'chore-navy', note: 'x' },
    { items, brief },
  )
  assert.equal(badOutfit.ok, false)
})
