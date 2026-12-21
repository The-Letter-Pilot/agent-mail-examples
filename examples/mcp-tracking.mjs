import { connect } from '../lib/mcp.mjs'

const call = await connect({ samples: true })
const { tracking_events } = await call('tlp_mailing_status', {
  status_reference: 'demo-letter-transit',
})

console.log('Simulated tracking events, oldest first')
for (const event of tracking_events.toSorted((a, b) => Date.parse(a.time) - Date.parse(b.time))) {
  console.log(event.time, event.location, event.description)
}
