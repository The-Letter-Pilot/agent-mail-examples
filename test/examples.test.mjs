import assert from 'node:assert/strict'
import test from 'node:test'
import { connect } from '../lib/mcp.mjs'
import { estimate } from '../lib/estimate.mjs'

test('quotes require integer USD cents and an estimate flag', () => {
  const quote = { estimate: true, amount_cents: 123, currency: 'USD' }
  assert.equal(estimate(quote), '$1.23')
  for (const invalid of [{ estimate: false }, { currency: 'EUR' }, { amount_cents: 1.5 }]) {
    assert.throws(() => estimate({ ...quote, ...invalid }))
  }
})

test('fixed MCP examples negotiate a version and reject missing sandbox markers', async t => {
  const version = '2025-11-25'
  const calls = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, 'https://sandbox.theletterpilot.com/api/mcp/sandbox')
    assert.equal(options.redirect, 'error')
    const { method, id } = JSON.parse(options.body)
    calls.push(method)
    if (method !== 'initialize') assert.equal(options.headers['MCP-Protocol-Version'], version)
    if (method === 'notifications/initialized') {
      assert.equal(id, undefined)
      return new Response(null, { status: 202 })
    }
    const result = {
      initialize: { protocolVersion: version },
      'tools/list': { tools: [{ name: 'tlp_mailing_status' }] },
      'tools/call': { structuredContent: {} },
    }[method]
    return Response.json({ jsonrpc: '2.0', id, result })
  })
  const call = await connect({ samples: true })
  await assert.rejects(call('unavailable'), /Missing tool/)
  await assert.rejects(call('tlp_mailing_status'), assert.AssertionError)
  assert.deepEqual(calls, ['initialize', 'notifications/initialized', 'tools/list', 'tools/call'])
})

test('x402 discovery refuses a live network even if the response says test', async t => {
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, 'https://sandbox.theletterpilot.com/api/v1/machine/letters')
    assert.equal(options.method, 'GET')
    assert.equal(options.redirect, 'error')
    return Response.json({
      test: true,
      payment_methods: { usdc: { enabled: true, network: 'eip155:8453' } },
    })
  })
  await assert.rejects(import('../examples/x402-discovery.mjs'), /Expected Base Sepolia/)
})
