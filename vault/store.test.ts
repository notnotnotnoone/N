import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {
  approveDraft,
  createDraft,
  discardDraft,
  ensureVault,
  imagePath,
  listDrafts,
  listItems,
  readBrief,
  readChat,
  readProfile,
  readTasteNote,
  replaceDraftRaw,
  updateDraft,
  updateItem,
  deleteItem,
  getItem,
  writeBrief,
  writeChat,
} from './store.ts'

async function tempVault() {
  const dir = await fsp.mkdtemp(path.join(os.tmpdir(), 'n-vault-'))
  process.env.VAULT_DIR = dir
  ensureVault()
  return dir
}

test('vault starts empty with blank profile and taste note', async () => {
  const dir = await tempVault()
  try {
    assert.deepEqual(await listItems(), [])
    assert.deepEqual(await listDrafts(), [])
    assert.deepEqual(await readProfile(), { build: '', contexts: [], antiGoals: [] })
    assert.equal(await readTasteNote(), '')
    assert.equal(await readBrief(), null)
    assert.deepEqual(await readChat(), { date: new Date().toLocaleDateString('en-CA'), messages: [] })
  } finally {
    await fsp.rm(dir, { recursive: true, force: true })
  }
})

test('draft upload -> ready description -> approve -> closet item', async () => {
  const dir = await tempVault()
  try {
    const draft = await createDraft({ buffer: Buffer.from('fake-jpeg'), originalName: 'hoodie.jpg', mime: 'image/jpeg' })
    assert.equal(draft.status, 'processing')
    assert.equal(draft.photos.raw, 'raw.jpg')
    assert.equal((await listDrafts()).length, 1)

    await updateDraft(draft.id, {
      label: 'Black heavyweight hoodie',
      category: 'Tops',
      color: '#35332f',
      colorName: 'Washed black',
      spec: { fit: 'Boxy', fabric: 'Heavy cotton', color: 'Faded black', vibe: 'Worn in' },
      photos: { raw: 'raw.jpg', cleaned: 'cleaned.png' },
      status: 'ready',
    })
    await fsp.writeFile(path.join(dir, 'intake', draft.id, 'cleaned.png'), 'cleaned')

    const item = await approveDraft(draft.id)
    assert.equal(item.id, draft.id)
    assert.equal(item.label, 'Black heavyweight hoodie')
    assert.equal((await listDrafts()).length, 0)
    assert.equal((await listItems()).length, 1)
    assert.ok(imagePath('items', item.id, 'cleaned.png'))
    assert.equal(imagePath('items', item.id, '../secret'), null)
  } finally {
    await fsp.rm(dir, { recursive: true, force: true })
  }
})

test('discard removes a draft and brief/chat round-trip', async () => {
  const dir = await tempVault()
  try {
    const draft = await createDraft({ buffer: Buffer.from('x'), originalName: 'x.png', mime: 'image/png' })
    await discardDraft(draft.id)
    assert.equal((await listDrafts()).length, 0)

    const date = new Date().toLocaleDateString('en-CA')
    const brief = {
      date,
      context: 'rain',
      directions: [{ id: 'd1', title: 'Quiet', line: 'Simple.', picked: true }],
      outfits: [{ id: 'o1', title: 'Quiet fit', items: ['a'] }],
      chosenOutfitId: 'o1',
    }
    await writeBrief(brief)
    assert.deepEqual(await readBrief(), brief)

    const chat = {
      date,
      messages: [
        { role: 'user' as const, text: 'hello' },
        {
          role: 'assistant' as const,
          text: 'Hi there.',
          parts: [
            { type: 'text' as const, text: 'Hi there.' },
            { type: 'outfit' as const, outfitId: 'o1' },
          ],
          tools: ['generate_outfit'],
        },
      ],
    }
    await writeChat(chat)
    assert.deepEqual(await readChat(), chat)
    assert.ok(fs.existsSync(path.join(dir, 'profile.json')))
  } finally {
    await fsp.rm(dir, { recursive: true, force: true })
  }
})

test('split draft keeps its group until approval and replaceDraftRaw swaps the raw file', async () => {
  const dir = await tempVault()
  try {
    const draft = await createDraft({
      buffer: Buffer.from('orig'),
      originalName: 'bed.png',
      mime: 'image/png',
      split: { group: 'g1', index: 0, total: 2 },
    })
    assert.equal(draft.photos.raw, 'raw.png')
    assert.deepEqual(draft.split, { group: 'g1', index: 0, total: 2 })

    const replaced = await replaceDraftRaw(draft.id, Buffer.from('crop'), 'image/jpeg')
    assert.equal(replaced.photos.raw, 'raw.jpg')
    assert.equal(replaced.photos.cleaned, undefined)
    assert.equal(await fsp.readFile(path.join(dir, 'intake', draft.id, 'raw.jpg'), 'utf8'), 'crop')
    assert.equal(fs.existsSync(path.join(dir, 'intake', draft.id, 'raw.png')), false)

    await updateDraft(draft.id, {
      label: 'Navy tee',
      category: 'Tops',
      color: '#223355',
      colorName: 'Navy',
      spec: { fit: 'Boxy', fabric: 'Cotton', color: 'Navy', vibe: 'Plain' },
      status: 'ready',
    })
    const item = await approveDraft(draft.id)
    assert.equal('split' in item, false)
    assert.equal(item.label, 'Navy tee')
  } finally {
    await fsp.rm(dir, { recursive: true, force: true })
  }
})

test('updateItem patches fields and deleteItem removes the folder', async () => {
  const dir = await tempVault()
  try {
    const draft = await createDraft({ buffer: Buffer.from('fake-jpeg'), originalName: 'tee.jpg', mime: 'image/jpeg' })
    await updateDraft(draft.id, {
      label: 'Tee',
      category: 'Tops',
      color: '#111111',
      colorName: 'black',
      spec: { fit: 'Boxy', fabric: 'Cotton', color: 'Black', vibe: 'Plain' },
      status: 'ready',
    })
    const item = await approveDraft(draft.id)
    const updated = await updateItem(item.id, { colorName: 'Off black', color: '#1b1b1d', spec: { color: 'Soft off black' } })
    assert.equal(updated.colorName, 'Off black')
    assert.equal(updated.spec.color, 'Soft off black')
    assert.equal(updated.spec.fit, 'Boxy')
    assert.equal((await getItem(item.id))?.color, '#1b1b1d')
    await deleteItem(item.id)
    assert.equal(await getItem(item.id), null)
    assert.equal((await listItems()).length, 0)
  } finally {
    await fsp.rm(dir, { recursive: true, force: true })
  }
})
