import assert from 'node:assert/strict'

// A public GET has no wallet, payment signature or letter attached.
const response = await fetch('https://sandbox.theletterpilot.com/api/v1/machine/letters', {
  method: 'GET',
  redirect: 'error',
  signal: AbortSignal.timeout(15000),
})
if (!response.ok) throw new Error(`Discovery returned HTTP ${response.status}`)
const discovery = await response.json()
assert.equal(discovery.test, true, 'Expected test mode')
const usdc = discovery.payment_methods?.usdc
assert.equal(usdc?.enabled, true, 'Test USDC is unavailable')
assert.equal(usdc.network, 'eip155:84532', 'Expected Base Sepolia')
console.log('Test USDC is available on Base Sepolia. No payment requested.')
