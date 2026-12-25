# API documentation gaps

Recorded 2026-12-25 from https://www.holded.com/es/desarrolladores.

- No published OpenAPI file at a stable URL was found; the docs site
  advertises an OpenAPI specification but the reference pages are
  rendered per endpoint. Types here are hand-built from the per-endpoint
  examples and marked optional where an example omitted a field.
- Money, units and stock are strings in responses but numbers or
  strings in some request examples (`units: 0` vs `"units": "1"`).
  Types therefore accept `string | number` where both appear.
- List endpoints disagree on envelopes: most return
  `{ items, cursor, has_more }`, `accounting-accounts` shows only
  `{ items }`. `paginate()` handles both.
- `recordPayment` on documents uses a `.../payments` sub-path that was
  not confirmed for every document type; it is typed loosely on purpose.
- `treasury/accounts/{id}/movements` is inferred from the documented
  "listado de movimientos de una cuenta bancaria" page; verify against
  a live account before relying on it.
- No rate-limit numbers are published as fixed values; limits are
  plan-dependent. The client honours `Retry-After`.
- No API terms page found; see `docs/TERMS.md`.
