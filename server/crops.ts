import sharp from 'sharp'
import type { Box } from '../brain/types.ts'

/** Grow a detected box a little so a sleeve or hem is never clipped. */
export function padBox(box: Box, padRatio = 0.04, minPad = 0.008): Box {
  const dx = Math.max((box.x1 - box.x0) * padRatio, minPad)
  const dy = Math.max((box.y1 - box.y0) * padRatio, minPad)
  const clamp = (v: number) => Math.min(1, Math.max(0, v))
  return {
    x0: clamp(box.x0 - dx),
    y0: clamp(box.y0 - dy),
    x1: clamp(box.x1 + dx),
    y1: clamp(box.y1 + dy),
  }
}

/** Rotate by EXIF orientation first, so detection and crops share one coordinate frame. */
export async function normalizeOrientation(input: Buffer): Promise<{ buffer: Buffer; mime: string }> {
  const out = await sharp(input).rotate().toBuffer({ resolveWithObject: true })
  const format = out.info.format
  const mime =
    format === 'png' ? 'image/png' : format === 'webp' ? 'image/webp' : format === 'gif' ? 'image/gif' : 'image/jpeg'
  return { buffer: out.data, mime }
}

/** Cut one padded garment out of the oriented photo as a clean JPEG. */
export async function cropBox(input: Buffer, box: Box): Promise<Buffer> {
  const meta = await sharp(input).metadata()
  const width = meta.width ?? 0
  const height = meta.height ?? 0
  if (!width || !height) throw new Error('Could not read the photo size for cropping.')
  const padded = padBox(box)
  const left = Math.max(0, Math.floor(padded.x0 * width))
  const top = Math.max(0, Math.floor(padded.y0 * height))
  const right = Math.min(width, Math.ceil(padded.x1 * width))
  const bottom = Math.min(height, Math.ceil(padded.y1 * height))
  const cropWidth = Math.max(1, right - left)
  const cropHeight = Math.max(1, bottom - top)
  return sharp(input)
    .extract({ left, top, width: cropWidth, height: cropHeight })
    .flatten({ background: '#f4eae2' })
    .jpeg({ quality: 95 })
    .toBuffer()
}
