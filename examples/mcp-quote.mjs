import assert from 'node:assert/strict'
import { connect } from '../lib/mcp.mjs'
import { estimate } from '../lib/estimate.mjs'

const call = await connect()
const availability = await call('tlp_check_availability')
assert.equal(availability.environment, 'test', 'Expected a test server')

const quote = await call('tlp_quote', { service: 'certified', page_count: 2 })
console.log('Sandbox estimate for two pages by Certified Mail', estimate(quote))
