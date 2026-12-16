import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildDescribeMessages,
  buildDetectMessages,
  normalizeDescription,
  normalizeDetection,
  parseDescription,
  parseDetectResult,
} from './describe.ts'
import type { PromptSet } from './types.ts'

const prompts: PromptSet = {
  narvis: 'narvis',
  dailyBrief: 'daily brief',
  itemFix: 'fix',
  itemDescription: 'Catalogue one real garment.',
  itemDetect: 'Find every garment and return boxes.',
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

test('buildDetectMessages sends the original photo with the detection prompt', () => {
  const messages = buildDetectMessages(prompts, { raw: Buffer.from('raw-photo'), rawMime: 'image/jpeg' })
  assert.equal(messages.length, 2)
  assert.deepEqual(messages[0], { role: 'system', content: prompts.itemDetect })
  const blocks = messages[1].content as { type: string; text?: string }[]
  assert.equal(blocks.filter((b) => b.type === 'image_url').length, 1)
  assert.ok(blocks.some((b) => b.text === 'Photo:'))
})

test('parseDetectResult normalizes boxes, clamps, drops duplicates and tiny boxes', () => {
  const one = parseDetectResult('{"items":[{"box":[100,200,600,800]}]}')
  assert.equal(one.notGarment, undefined)
  assert.equal('boxes' in one, true)
  if ('boxes' in one) {
    assert.equal(one.boxes.length, 1)
    assert.deepEqual(one.boxes[0], { x0: 0.1, y0: 0.2, x1: 0.6, y1: 0.8 })
  }

  const messy = normalizeDetection({
    items: [
      { box: [0, 0, 500, 500] },
      { box: [10, 20, 480, 490] }, // duplicate of the first
      { box: [1, 2, 5, 5] }, // too small
      { box: [900, 900, 1000, 1000] },
      { box: [1200, -50, 400, 200] }, // reversed + out of range
      { box: 'bad' },
    ],
  })
  assert.equal(messy.notGarment, undefined)
  if ('boxes' in messy) {
    assert.equal(messy.boxes.length, 3)
    assert.deepEqual(messy.boxes[0], { x0: 0, y0: 0, x1: 0.5, y1: 0.5 })
    assert.deepEqual(messy.boxes[1], { x0: 0.4, y0: 0, x1: 1, y1: 0.2 })
    assert.deepEqual(messy.boxes[2], { x0: 0.9, y0: 0.9, x1: 1, y1: 1 })
  }

  const fractional = parseDetectResult('{"items":[{"box":[0.1,0.1,0.4,0.5]}]}')
  if ('boxes' in fractional) {
    assert.deepEqual(fractional.boxes[0], { x0: 0.1, y0: 0.1, x1: 0.4, y1: 0.5 })
  } else {
    assert.fail('fractional box should parse')
  }

  const refusal = parseDetectResult('{"notGarment":true,"reason":"this is an app icon"}')
  assert.equal(refusal.notGarment, true)
  if (refusal.notGarment) assert.equal(refusal.reason, 'This is an app icon')

  const none = parseDetectResult('{"items":[]}')
  assert.equal(none.notGarment, true)
  if (none.notGarment) assert.match(none.reason, /could not find/i)

  assert.throws(() => parseDetectResult('no json here'), /did not return valid JSON/)
})
