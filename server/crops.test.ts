import test from 'node:test'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import { cropBox, normalizeOrientation, padBox } from './crops.ts'

test('padBox grows a box slightly and clamps to the photo edges', () => {
  const inner = padBox({ x0: 0.4, y0: 0.4, x1: 0.6, y1: 0.6 })
  assert.ok(inner.x0 < 0.4 && inner.x1 > 0.6)
  assert.ok(inner.y0 < 0.4 && inner.y1 > 0.6)
  const edge = padBox({ x0: 0.01, y0: 0, x1: 0.99, y1: 1 })
  assert.equal(edge.x0, 0)
  assert.equal(edge.y0, 0)
  assert.equal(edge.x1, 1)
  assert.equal(edge.y1, 1)
})

test('cropBox cuts the padded region out of the photo as JPEG', async () => {
  const photo = await sharp({ create: { width: 200, height: 100, channels: 3, background: '#ff0000' } })
    .png()
    .toBuffer()
  const crop = await cropBox(photo, { x0: 0.25, y0: 0.25, x1: 0.75, y1: 0.75 })
  const meta = await sharp(crop).metadata()
  assert.equal(meta.format, 'jpeg')
  // 50% wide plus 4% of the box width on each side (200px * 0.54 ≈ 108px);
  // 50% tall plus 4% on each side (100px * 0.54 ≈ 54px).
  assert.ok((meta.width ?? 0) >= 100 && (meta.width ?? 0) <= 116)
  assert.ok((meta.height ?? 0) >= 50 && (meta.height ?? 0) <= 60)

  const full = await cropBox(photo, { x0: 0, y0: 0, x1: 1, y1: 1 })
  const fullMeta = await sharp(full).metadata()
  assert.equal(fullMeta.width, 200)
  assert.equal(fullMeta.height, 100)
})

test('normalizeOrientation re-encodes an image and reports a usable mime', async () => {
  const photo = await sharp({ create: { width: 40, height: 30, channels: 3, background: '#cccccc' } })
    .png()
    .toBuffer()
  const normalized = await normalizeOrientation(photo)
  assert.equal(normalized.mime, 'image/png')
  const meta = await sharp(normalized.buffer).metadata()
  assert.equal(meta.width, 40)
  assert.equal(meta.height, 30)
})
