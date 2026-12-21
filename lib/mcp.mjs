import assert from 'node:assert/strict'

// Both Letter Pilot endpoints return JSON for these Streamable HTTP requests.
export async function connect({ samples = false } = {}) {
  const url = samples
    ? 'https://sandbox.theletterpilot.com/api/mcp/sandbox'
    : 'https://sandbox.theletterpilot.com/api/mcp'
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json, text/event-stream',
  }
  let id = 0

  async function send(method, params) {
    const message = { jsonrpc: '2.0', method, params }
    if (method !== 'notifications/initialized') message.id = ++id
    const response = await fetch(url, {
      method: 'POST', headers, body: JSON.stringify(message),
      redirect: 'error', signal: AbortSignal.timeout(15000),
    })
    if (!response.ok) throw new Error(`${method} returned HTTP ${response.status}`)
    if (message.id === undefined) {
      assert.equal(response.status, 202)
      return
    }
    const reply = await response.json()
    assert.equal(reply.jsonrpc, '2.0')
    assert.equal(reply.id, message.id)
    if (reply.error) throw new Error(`${method} failed with RPC code ${reply.error.code}`)
    return reply.result
  }

  const protocolVersion = '2025-11-25'
  const hello = await send('initialize', {
    protocolVersion, capabilities: {},
    clientInfo: { name: 'letter-pilot-examples', version: '1.0.0' },
  })
  assert.equal(hello.protocolVersion, protocolVersion, 'Unsupported MCP version')
  headers['MCP-Protocol-Version'] = hello.protocolVersion
  await send('notifications/initialized')
  const { tools } = await send('tools/list', {})

  return async function call(name, args = {}) {
    assert(tools.some(tool => tool.name === name), `Missing tool ${name}`)
    const result = await send('tools/call', { name, arguments: args })
    if (result.isError) throw new Error(`${name} returned a tool error`)
    if (samples) assert.equal(result.structuredContent.sandbox, true)
    return result.structuredContent
  }
}
