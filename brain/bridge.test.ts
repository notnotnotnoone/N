import test from 'node:test'
import assert from 'node:assert/strict'
import { bridgeTools, bridgeUrl, callBridge, registerBridge } from './bridge.ts'

test('bridge registers tools, forwards one call, and releases cleanly', async () => {
  const schema = [
    {
      type: 'function' as const,
      function: { name: 'list_closet', description: 'List items', parameters: { type: 'object', properties: {} } },
    },
  ]
  const bridge = registerBridge({
    tools: schema,
    call: async (name, args) => ({ ok: true, result: { name, args } }),
  })
  assert.equal(bridgeTools(bridge.id).length, 1)
  const out = await callBridge(bridge.id, 'list_closet', { hello: 'closet' })
  assert.deepEqual(out, { ok: true, result: { name: 'list_closet', args: { hello: 'closet' } } })
  assert.match(bridgeUrl(bridge.id), new RegExp(`/api/bridge/${bridge.id}$`))
  bridge.release()
  assert.throws(() => bridgeTools(bridge.id), /No active N agent turn/)
  await assert.rejects(callBridge(bridge.id, 'list_closet', {}), /No active N agent turn/)
})
