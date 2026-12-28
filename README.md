# The Letter Pilot agent examples

Estimate postage, follow a sample letter and check x402 availability with plain JavaScript. Each example runs against The Letter Pilot's public sandbox. You need Node.js 22 or later and an internet connection. No package installation, account, API key or wallet is required.

## Try a quote

Clone the examples, then run the first script.

```sh
git clone https://github.com/The-Letter-Pilot/agent-mail-examples.git
cd agent-mail-examples
node examples/mcp-quote.mjs
```

You’ll see the current estimated price in USD for a two-page Certified Mail letter. The example connects to the Model Context Protocol (MCP) server, lists tools, verifies test mode and calls `tlp_quote`. The server returns integer cents. Use the final reviewed total for any payment decision.

## Try the other examples

| Run from the repository root | What you'll see |
| --- | --- |
| `node examples/mcp-tracking.mjs` | Three fictional scans in chronological order, from Fort Collins through Denver to Omaha |
| `node examples/rest-quote.mjs` | A one-page First-Class Mail estimate over HTTP |
| `node examples/x402-discovery.mjs` | Whether test USDC is enabled on Base Sepolia (`eip155:84532`) |

The scripts use fixed test URLs and refuse redirects. They create no drafts or orders, sign no transactions and send no mail. If a service is unavailable or a safety check fails, the command exits with an error.

## Connect your own client

Use Streamable HTTP with no authentication for these public examples.

| MCP endpoint | Use it for |
| --- | --- |
| `https://sandbox.theletterpilot.com/api/mcp` | Testing your integration with fictional data, starting with `tlp_check_availability` and `tlp_quote` |
| `https://sandbox.theletterpilot.com/api/mcp/sandbox` | Built-in demonstrations with `sandbox: true`, including the fixed `demo-letter-transit` tracking reference |

Try changing the tracking reference to `demo-letter-delivered` to see the last scan. You can also [open the interactive examples](https://sandbox.theletterpilot.com/mcp#sandbox) to inspect requests and responses without writing code.

The [MCP helper](lib/mcp.mjs) shows the JSON request sequence for these two endpoints. For a general-purpose MCP client, use an SDK that supports your server's transport and authentication requirements. REST quotes and x402 discovery are independent HTTP requests.

## Before sending real mail

Keep test and live connections separate. Use fictional data during testing. The hosted sandbox can save test records and contact configured webhooks. The fixed demonstrations use sample data.

- **MCP** — For new live connections, use Streamable HTTP at `https://mcp.theletterpilot.com`. Guest connections have 13 tools. A registered OAuth client can request account access for this URL. After authorization, run `tools/list` again for the full catalog of up to 49 tools. Each tool checks your permissions.
- **Existing connections** — ChatGPT and other clients using `https://theletterpilot.com/api/mcp` can keep that URL. Switching URLs requires a separate authorization. Claude and Agent Mail have their own endpoints in the [connection guide](https://theletterpilot.com/mcp).
- **Checkout** — Confirm the document, addresses and total with the sender before checkout, or enforce the account owner's explicit spending authorization for an agent.
- **REST** — See the [developer guide](https://theletterpilot.com/developers) for permissions and request formats. Store scoped credentials on your server.
- **x402** — The example stops after a public GET. For real mail, independently check [live discovery](https://theletterpilot.com/api/v1/machine/letters) for `test: false`, USDC enabled and Base (`eip155:8453`). Stop on any mismatch. Verify the destination, amount and authorization before signing. A live payment can spend real funds and release physical mail.

Run `node --test` for offline checks. The tests use local fixtures and never contact the service.
