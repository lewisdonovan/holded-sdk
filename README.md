# holded-sdk

[![CI](https://github.com/lewisdonovan/holded-sdk/actions/workflows/ci.yml/badge.svg)](https://github.com/lewisdonovan/holded-sdk/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/holded-sdk)](https://www.npmjs.com/package/holded-sdk)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![Node >= 20](https://img.shields.io/badge/node-%3E%3D20-blue)](https://nodejs.org)

**A typed TypeScript SDK, CLI and MCP server for the [Holded](https://developers.holded.com) API — invoicing, accounting, CRM, projects and team, in one package.**

Holded has no official JavaScript SDK. This one is typed from the
published API docs, retries on 429/5xx, paginates for you, and ships
an MCP server so AI tools can read (and, carefully, write) your Holded
data. ESM + CommonJS, Node 20+, MIT.

## Quick start (30 seconds)

```bash
npm install holded-sdk
```

```ts
import { Holded } from "holded-sdk";

const holded = new Holded({ apiKey: process.env.HOLDED_API_KEY! });

// List every invoice (all pages, automatically)
const invoices = await holded.invoices.collectAll();
console.log(invoices[0]?.document_number, invoices[0]?.total);

// Create a contact
await holded.contacts.create({ name: "Acme Corp", email: "hola@acme.example", type: ["client"] });
```

Get your API key from Holded: **Settings → Integrations → API key**.
Keep it in an environment variable, never in source code.

## CLI

```bash
npx holded export contacts --format csv --out contacts.csv
npx holded export invoices --format json --limit 100
npx holded export products --format csv
```

`HOLDED_API_KEY` env var, or `--api-key`. Formats: `csv` or `json`.

## MCP server

Read tools (contacts, invoices, products, payments, ledger,
accounting accounts, deals, projects, employees) are on by default.
Write tools (`create_invoice`, `create_contact`) are dry-run by
default and refuse to write unless both flags are passed:

```bash
# read-only, dry-run writes
npx holded-mcp
# allow real writes (still dry-run unless --no-dry-run)
HOLDED_API_KEY=... npx holded-mcp --allow-writes --no-dry-run
```

Use it from any MCP client with a stdio transport, e.g. Claude
Desktop / VS Code. Requires `HOLDED_API_KEY`.

## API reference

| Resource                    | Methods                                                               | Endpoint                      |
| --------------------------- | --------------------------------------------------------------------- | ----------------------------- |
| `holded.contacts`           | list, listAll, collectAll, get, create, update, remove                | `/api/v2/contacts`            |
| `holded.invoices`           | list, listAll, collectAll, get, create, update, remove, recordPayment | `/api/v2/invoices`            |
| `holded.estimates`          | same as invoices                                                      | `/api/v2/estimates`           |
| `holded.salesOrders`        | same as invoices                                                      | `/api/v2/sales-orders`        |
| `holded.products`           | list, listAll, collectAll, get, create, update, remove                | `/api/v2/products`            |
| `holded.payments`           | list, listAll, get, create, update, remove                            | `/api/v2/payments`            |
| `holded.treasuryAccounts`   | list, listAll, get, create, update, remove, movements                 | `/api/v2/treasury/accounts`   |
| `holded.ledgerEntries`      | list, listAll, get, create, update, remove                            | `/api/v2/ledger-entries`      |
| `holded.accountingAccounts` | list, collectAll, create                                              | `/api/v2/accounting-accounts` |
| `holded.deals`              | list, listAll, get, create, update, remove                            | `/api/v2/crm/deals`           |
| `holded.projects`           | list, listAll, get, create, update, remove                            | `/api/v2/projects/projects`   |
| `holded.employees`          | list, listAll                                                         | `/api/v2/employees`           |

Every list method accepts a `cursor`/`limit` query. `collectAll()`
fetches all pages. Money amounts are strings (as Holded returns
them). Errors are typed: `AuthenticationError` (401),
`ForbiddenError` (403), `NotFoundError` (404), `ValidationError`
(422), `RateLimitError` (429, with `retryAfterSeconds`), `ServerError`
(5xx), `NetworkError`. Retries use exponential backoff with jitter and
honour `Retry-After`.

## Alternatives

|                                            | holded-sdk  | `holded` (npm) | `@energio/holded-mcp` | Raw `fetch` |
| ------------------------------------------ | ----------- | -------------- | --------------------- | ----------- |
| TypeScript types                           | ✅ full     | ❌ minimal     | MCP only              | ❌          |
| Invoicing, accounting, CRM, projects, team | ✅          | partial        | read-only MCP         | manual      |
| Retries / pagination                       | ✅ built in | ❌             | ❌                    | manual      |
| CLI export                                 | ✅          | ❌             | ❌                    | ❌          |
| MCP server with guarded writes             | ✅          | ❌             | ✅                    | ❌          |

Holded also publishes its own MCP server reference; this SDK is an
independent, MIT-licensed client that works with any MCP host.

## FAQ

**Do I need a paid Holded plan?** You need an account and an API key.
Rate limits are plan-dependent; the client honours `Retry-After`.

**Is my API key sent anywhere else?** No. Requests go straight from
your process to `api.holded.com` with `Authorization: Bearer <key>`.

**Can I use it from CommonJS?** Yes: `require("holded-sdk")` works;
the package ships ESM and CJS builds.

**Why are money fields strings?** That is how the Holded API returns
them. Parse with `Number()` when you do arithmetic.

**Does it cover the whole API?** No. v1 covers invoicing, treasury,
accounting, CRM, projects and team. See `docs/API-GAPS.md` for known
documentation gaps. Open an issue for the next resource.

## Development

```bash
pnpm install
pnpm run typecheck && pnpm run lint && pnpm run test:coverage && pnpm run build
```

Tests use recorded fixtures from the published docs and an injected
`fetch`. CI never calls the live API. Releases are automated with
semantic-release and npm trusted publishing — see `RELEASING.md`.

## Sponsors

If this saves you time, [sponsor the project](https://github.com/sponsors/lewisdonovan).
The SDK is free and MIT-licensed; sponsorships fund maintenance.

## Licence

MIT. See `LICENSE`. Not affiliated with Holded.

---

# holded-sdk (español)

SDK de TypeScript tipado, CLI y servidor MCP para la API de
[Holded](https://developers.holded.com): facturación, contabilidad,
tesorería, CRM, proyectos y equipo, en un solo paquete.

## Inicio rápido

```bash
npm install holded-sdk
```

```ts
import { Holded } from "holded-sdk";

const holded = new Holded({ apiKey: process.env.HOLDED_API_KEY! });
const facturas = await holded.invoices.collectAll(); // todas las páginas
await holded.contacts.create({ name: "Acme Corp", email: "hola@acme.example", type: ["client"] });
```

Consigue tu clave API en Holded: **Ajustes → Integraciones → Clave API**.
Guárdala en una variable de entorno, nunca en el código.

## CLI

```bash
npx holded export contacts --format csv --out contactos.csv
npx holded export invoices --format json --limit 100
npx holded export products --format csv
```

## Servidor MCP

Las herramientas de lectura están activas por defecto. Las de
escritura (`create_invoice`, `create_contact`) hacen dry-run por
defecto y exigen `--allow-writes --no-dry-run` para escribir de verdad:

```bash
HOLDED_API_KEY=... npx holded-mcp --allow-writes --no-dry-run
```

## Preguntas frecuentes

**¿Necesito un plan de pago?** Necesitas una cuenta y una clave API.
Los límites de uso dependen del plan; el cliente respeta `Retry-After`.

**¿A dónde va mi clave API?** Solo a `api.holded.com`, desde tu
proceso, como `Authorization: Bearer <clave>`.

**¿Funciona en CommonJS?** Sí: `require("holded-sdk")` funciona.
El paquete incluye builds ESM y CJS.

**¿Por qué los importes son cadenas?** Así los devuelve la API de
Holded. Usa `Number()` al hacer cálculos.

## Licencia

MIT. Véase `LICENSE`. Proyecto independiente, no afiliado a Holded.
