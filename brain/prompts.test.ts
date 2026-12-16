import test from 'node:test'
import assert from 'node:assert/strict'
import fsp from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { executeFixTool, executeTool, FIX_TOOL_SCHEMAS, parseItemPatch, TOOL_SCHEMAS } from './tools.ts'
import { loadPrompts } from './prompts.ts'
import { asWireHistory, buildThreadRequest } from './agent.ts'
import {
  approveDraft,
  createDraft,
  ensureVault,
  getDraft,
  getItem,
  updateDraft,
  type Brief,
  type Item,
} from '../vault/store.ts'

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

test('all six prompts load and are non-empty', async () => {
  const prompts = await loadPrompts()
  for (const key of ['narvis', 'dailyBrief', 'itemFix', 'itemDescription', 'itemDetect', 'imageCleanup'] as const) {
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

test('update_item_fields patches a Closet item and an Intake draft, preserving untouched notes', async () => {
  const previous = process.env.VAULT_DIR
  const dir = await fsp.mkdtemp(path.join(os.tmpdir(), 'n-fix-vault-'))
  process.env.VAULT_DIR = dir
  try {
    ensureVault()
    const itemDraft = await createDraft({ buffer: Buffer.from('x'), originalName: 'tee.jpg', mime: 'image/jpeg' })
    await updateDraft(itemDraft.id, {
      label: 'Grey sweater',
      category: 'Tops',
      color: '#d5d5d0',
      colorName: 'light grey',
      spec: { fit: 'Boxy', fabric: 'Heavy cotton', color: 'Light grey', vibe: 'Worn in' },
      status: 'ready',
    })
    const item = await approveDraft(itemDraft.id)

    const itemFix = await executeFixTool(
      'update_item_fields',
      { colorName: 'Ink navy', color: '#2F3A55', spec: { color: 'Deep ink navy' } },
      { kind: 'items', id: item.id },
    )
    assert.equal(itemFix.ok, true)
    const stored = await getItem(item.id)
    assert.equal(stored?.colorName, 'Ink navy')
    assert.equal(stored?.color, '#2f3a55')
    assert.equal(stored?.spec.color, 'Deep ink navy')
    assert.equal(stored?.spec.fit, 'Boxy')
    assert.equal(stored?.label, 'Grey sweater')

    const intakeDraft = await createDraft({ buffer: Buffer.from('y'), originalName: 'shirt.jpg', mime: 'image/jpeg' })
    await updateDraft(intakeDraft.id, {
      label: 'Untitled piece',
      category: 'Extras',
      color: '#b9b0a8',
      colorName: 'Unclassified',
      spec: { fit: 'Unclear', fabric: 'Looks like cotton', color: '', vibe: '' },
      status: 'ready',
    })
    const draftFix = await executeFixTool(
      'update_item_fields',
      { label: 'Navy chore shirt', category: 'Outerwear', spec: { fit: 'Boxy, cropped' } },
      { kind: 'intake', id: intakeDraft.id },
    )
    assert.equal(draftFix.ok, true)
    const storedDraft = await getDraft(intakeDraft.id)
    assert.equal(storedDraft?.label, 'Navy chore shirt')
    assert.equal(storedDraft?.category, 'Outerwear')
    assert.equal(storedDraft?.spec.fit, 'Boxy, cropped')
    assert.equal(storedDraft?.spec.fabric, 'Looks like cotton')

    const bad = await executeFixTool('update_item_fields', { color: 'not-a-hex' }, { kind: 'items', id: item.id })
    assert.equal(bad.ok, false)
    assert.match(JSON.stringify(bad.result), /hex/)
  } finally {
    if (previous === undefined) delete process.env.VAULT_DIR
    else process.env.VAULT_DIR = previous
    await fsp.rm(dir, { recursive: true, force: true })
  }
})

test('get_brief resolves numbered outfits and labels; swap updates the shared context', async () => {
  const brief: Brief = {
    ...emptyBrief(),
    outfits: [{ id: 'o1', title: 'Quiet fit', items: ['hoodie-black', 'jeans-wash'] }],
    chosenOutfitId: 'o1',
  }
  const ctx = { items, brief, saveBrief: async () => {} }
  const seen = await executeTool('get_brief', {}, ctx)
  assert.equal(seen.ok, true)
  assert.match(JSON.stringify(seen.result), /"number":1/)
  assert.match(JSON.stringify(seen.result), /"label":"Sun-faded black hoodie"/)
  assert.match(JSON.stringify(seen.result), /"wearingToday":true/)

  const swap = await executeTool(
    'swap_outfit_item',
    { outfitId: 'o1', replaceItemId: 'hoodie-black', replacementItemId: 'chore-navy' },
    ctx,
  )
  assert.equal(swap.ok, true)
  assert.deepEqual(ctx.brief.outfits[0].items, ['chore-navy', 'jeans-wash'])
})

test('buildThreadRequest opens a blank thread and folds history prose', async () => {
  const prompts = await loadPrompts()
  const start = buildThreadRequest(prompts, {
    messages: [],
    brief: emptyBrief(),
    items,
    profile: { build: '', contexts: [], antiGoals: [] },
    tasteNote: '',
    tools: { items, brief: emptyBrief() },
    onEvent: () => {},
  })
  assert.match(start.system, /Daily Brief/)
  assert.match(start.system, /Sun-faded black hoodie/)
  assert.deepEqual(start.messages, [{ role: 'user', content: 'Start the Daily Brief.' }])

  const history = asWireHistory([
    { role: 'user', text: 'cold morning' },
    { role: 'assistant', text: 'Wear the hoodie.' },
    { role: 'user', text: 'swap the jeans' },
  ])
  assert.equal(history.length, 3)
  const merged = asWireHistory([
    { role: 'user', text: 'one' },
    { role: 'user', text: 'two' },
  ])
  assert.equal(merged.length, 1)
  assert.equal(merged[0].content, 'one\n\ntwo')
})
