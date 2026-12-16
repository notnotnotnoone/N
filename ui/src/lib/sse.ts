export async function postSse<T = any>(
  path: string,
  body: unknown,
  onEvent: (event: T) => void,
): Promise<void> {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const payload = await res.json().catch(() => null)
    throw new Error(payload?.error || `Request failed (${res.status})`)
  }
  if (!res.body) throw new Error('The server returned no stream.')
  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const chunks = buffer.split(/\r?\n\r?\n/)
    buffer = chunks.pop() ?? ''
    for (const chunk of chunks) {
      for (const line of chunk.split(/\r?\n/)) {
        const trimmed = line.trim()
        if (!trimmed.startsWith('data:')) continue
        try {
          onEvent(JSON.parse(trimmed.slice(5).trim()) as T)
        } catch {
          // Ignore malformed keepalive lines.
        }
      }
    }
  }
}
