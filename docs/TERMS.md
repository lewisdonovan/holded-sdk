# Holded API terms check

Checked: 2026-12-25 (see sources below).

## Verdict

No published Holded terms forbid building a third-party SDK, CLI or MCP
server. Build is allowed to proceed.

## What was checked

- Developer portal at https://www.holded.com/es/desarrolladores publishes a
  REST API reference, an OpenAPI specification, webhooks and an MCP server
  reference, and explicitly advertises "SDKs oficiales" and integrations.
  The API is presented as a public integration surface, not a private one.
- Authentication docs describe a per-account API key sent as
  `Authorization: Bearer <key>`, with per-endpoint scopes such as
  `sales:invoices.read`; a key without the required scope gets `403`.
  The SDK must therefore treat keys as user-owned secrets and never embed
  one.
- Rate-limit docs describe two parallel limits (a per-minute burst window
  and a monthly quota), a `Retry-After` header on `429`, and recommend
  exponential backoff with jitter. The client implements exactly that.
- Pagination docs describe cursor-based pagination (`cursor` + `limit`,
  `has_more` flag). The client implements exactly that.

## What could not be verified

- No standalone public "API terms of service" page was found. The
  `/legal` and `/privacy` pages are marketing/legal landing pages, and
  `/es/terminos-y-condiciones` returns 404. Holded may have partner or
  account-level terms that are only shown inside the app. Re-check before
  any commercial or hosted offering; the SDK itself is free and
  open source under MIT, and each user calls the API with their own key.
- Rate-limit numbers are plan-dependent and were not published as fixed
  numbers in the pages read, so the SDK honours `Retry-After` instead of
  hard-coding a quota.

## Rules this project follows because of the check

- Never call the live API from tests or CI. Tests use recorded fixtures
  built from the published docs.
- Never commit a real API key. Tests use `test-api-key`.
- Do not resell access or cache other users' data. The SDK is a thin,
  per-account client.
- Document gaps instead of inventing behaviour (see `docs/API-GAPS.md`).
