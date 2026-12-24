import { removeBackground } from '@imgly/background-removal'
import { mediaUrl } from './types'

/**
 * Remove the background locally in the browser as a transparent PNG and
 * persist it as `cleaned.png` on the local server.
 */
export async function cleanBackgroundInBrowser(
  kind: 'intake' | 'items',
  id: string,
  rawFile: string,
): Promise<void> {
  const src = mediaUrl(kind, id, rawFile)
  const pngBlob = await removeBackground(src, {
    output: { format: 'image/png' },
  })
  const res = await fetch(`/api/${kind}/${encodeURIComponent(id)}/cleaned`, {
    method: 'POST',
    headers: { 'Content-Type': 'image/png' },
    body: pngBlob,
  })
  if (!res.ok) {
    const payload = await res.json().catch(() => null)
    throw new Error(payload?.error || `Failed to save cleaned photo (${res.status})`)
  }
}
