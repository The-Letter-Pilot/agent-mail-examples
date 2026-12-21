import assert from 'node:assert/strict'
import { estimate } from '../lib/estimate.mjs'

const response = await fetch('https://sandbox.theletterpilot.com/api/v1/quote', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ service: 'first_class', page_count: 1 }),
  redirect: 'error',
  signal: AbortSignal.timeout(15000),
})
if (!response.ok) throw new Error(`Quote returned HTTP ${response.status}`)
const quote = await response.json()
assert.equal(quote.test, true, 'Expected a test quote')
console.log('Sandbox estimate for one page by First-Class Mail', estimate(quote))
