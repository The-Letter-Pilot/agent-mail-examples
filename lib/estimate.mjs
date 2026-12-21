import assert from 'node:assert/strict'

export function estimate(quote) {
  assert.equal(quote.estimate, true)
  assert.equal(quote.currency, 'USD')
  assert(Number.isSafeInteger(quote.amount_cents) && quote.amount_cents >= 0)
  return new Intl.NumberFormat('en-US', {
    style: 'currency', currency: quote.currency,
  }).format(quote.amount_cents / 100)
}
