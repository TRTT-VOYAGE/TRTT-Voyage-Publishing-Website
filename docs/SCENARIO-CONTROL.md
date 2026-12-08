# DR-DK OS-AI Scenario Control Menu

The ASHES KING Command Center exposes four menu actions backed by the authenticated server route `POST /api/command-center/scenarios`. A menu click starts a server-side scenario request; it does not navigate to a blank page.

## Owner authentication

- The endpoint uses the existing `COMMAND_CENTER_ACCESS_TOKEN` through `lib/command-center/auth.js`.
- Enter the configured token in the page's password field. The page does not store it in local storage.
- The API rejects unauthenticated calls and does not expose integration credentials.
- No token value belongs in source control or chat.

## Scenario definitions and current gates

| Menu | Steps | Actual behavior |
|---|---|---|
| সংবাদ | Fetch News → Publish Blog → WhatsApp → Sheet | Fetches public Blogger JSON feeds. Blog publish is blocked because the direct-publish workflow is disabled. WhatsApp is blocked because no verified WhatsApp Business sender integration is configured. The Sheet step writes a scenario receipt through the existing Google audit Sheet integration when configured. |
| PRAN Edition | Bill → VAT → WhatsApp Bill | Validates customer and line items, then calculates subtotal, VAT and total using the shared invoice core. WhatsApp delivery is blocked until a verified Business sender and recipient consent are available. |
| TRTT Voyage | New Route → Deploy Vercel → WhatsApp 1,200 Users | Validates origin, destination and a real calendar date; returns a route request draft. Production deployment is blocked pending a separately approved release. Bulk messaging is blocked pending verified sender, opt-in and campaign approval. |
| Blog | Fetch Posts → Validate Source → Prepare Draft → Publish Blog | Fetches public Blogger feed entries, validates an approved HTTPS source link and returns a source-linked draft preview. It does not write or publish Blogger content. |

## Status contract

- `OFF`: no scenario execution is active.
- `RUNNING`: an authenticated backend execution request is in progress.
- `SUCCESS`: every step completed.
- `PARTIAL`: at least one step passed and at least one step is explicitly blocked.
- `BLOCKED`: every step is gated and no step passed.
- `FAILED`: a required execution step failed.

Green lamps are used only for RUNNING and SUCCESS. A blocked downstream step must never be shown as successful.

## External side-effect policy

A scenario click may run safe reads, validation and local calculations. It does not implicitly authorize:
- publishing public Blogger posts;
- sending WhatsApp messages or contacting 1,200 recipients;
- deploying production Vercel assets;
- changing external service configuration.

Those steps remain visible in the execution result as BLOCKED until their exact provider integration, credentials, recipient consent, tests and required Owner approval exist.

## Tests

`tests/command-center-scenarios.test.js` covers approved feed URLs, fetch/Sheet receipts, invoice calculations, required invoice fields, route validation, publish/send/deploy gates and unknown scenario rejection.
