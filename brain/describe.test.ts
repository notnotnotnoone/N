import test from 'node:test'
import assert from 'node:assert/strict'
import { buildDescribeMessages, normalizeDescription, parseDescription } from './describe.ts'
import type { PromptSet } from './types.ts'

const prompts: PromptSet = {
  narvis: 'narvis',
  dailyBrief: 'daily brief',
  itemFix: 'fix',
  itemDescription: 'Catalogue one real garment.',
  imageCleanup: 'clean',
}

test('buildDescribeMessages always sends the original photo, and the cleaned one only when supplied', () => {
  const raw = Buffer.from('raw-photo')
  const plain = buildDescribeMessages(prompts, { raw, rawMime: 'image/jpeg' })
  assert.equal(plain.length, 2)
  assert.deepEqual(plain[0], { role: 'system', content: prompts.itemDescription })
  const plainBlocks = plain[1].content as { type: string; text?: string }[]
  assert.equal(plainBlocks.filter((b) => b.type === 'image_url').length, 1)
  assert.ok(plainBlocks.some((b) => b.text === 'Photo:'))
  assert.ok(!plainBlocks.some((b) => b.text === 'Cleaned photo:'))

  const withCleaned = buildDescribeMessages(prompts, {
    raw,
    rawMime: 'image/jpeg',
    cleaned: Buffer.from('cleaned-photo'),
    cleanedMime: 'image/png',
  })
  const blocks = withCleaned[1].content as { type: string; text?: string }[]
  assert.equal(blocks.filter((b) => b.type === 'image_url').length, 2)
  assert.ok(blocks.some((b) => b.text === 'Original photo:'))
  assert.ok(blocks.some((b) => b.text === 'Cleaned photo:'))
})

test('parseDescription validates fields and keeps the not-garment refusal', () => {
  const full = parseDescription(
    '```json\n{"label":"navy tee","category":"Tops","color":"#294279","colorName":"navy","spec":{"fit":"boxy","fabric":"cotton","color":"deep navy","vibe":"softened"}}\n```',
  )
  assert.equal(full.notGarment, undefined)
  assert.equal(full.label, 'navy tee')
  assert.equal(full.category, 'Tops')
  assert.equal(full.color, '#294279')
  assert.deepEqual(full.spec, { fit: 'boxy', fabric: 'cotton', color: 'deep navy', vibe: 'softened' })

  const fallback = normalizeDescription({ category: 'Hats', color: 'navy' })
  assert.equal(fallback.category, 'Extras')
  assert.equal(fallback.color, '#b9b0a8')

  const refusal = parseDescription('{"notGarment":true,"reason":"this is an app icon"}')
  assert.equal(refusal.notGarment, true)
  assert.equal(refusal.reason, 'This is an app icon')
  assert.equal(refusal.spec.fit, '')
  assert.equal(refusal.label, 'Untitled piece')

  assert.throws(() => parseDescription('I cannot tell what this is.'), /did not return valid JSON/)
})
