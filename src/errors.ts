/** Typed errors for the Holded API. */
export class HoldedError extends Error {
  readonly status: number;
  readonly body: unknown;
  readonly method: string;
  readonly path: string;

  constructor(message: string, opts: { status: number; body?: unknown; method?: string; path?: string }) {
    super(message);
    this.name = new.target.name;
    this.status = opts.status;
    this.body = opts.body ?? null;
    this.method = opts.method ?? "";
    this.path = opts.path ?? "";
  }
}

export class AuthenticationError extends HoldedError {}
export class ForbiddenError extends HoldedError {}
export class NotFoundError extends HoldedError {}
export class ValidationError extends HoldedError {
  readonly errors: unknown;
  constructor(message: string, opts: ConstructorParameters<typeof HoldedError>[1]) {
    super(message, opts);
    this.errors = (opts.body as { errors?: unknown } | null)?.errors ?? opts.body ?? null;
  }
}
export class RateLimitError extends HoldedError {
  readonly retryAfterSeconds: number | null;
  constructor(message: string, opts: ConstructorParameters<typeof HoldedError>[1] & { retryAfterSeconds?: number | null }) {
    super(message, opts);
    this.retryAfterSeconds = opts.retryAfterSeconds ?? null;
  }
}
export class ServerError extends HoldedError {}
export class NetworkError extends HoldedError {
  constructor(message: string, cause?: unknown) {
    super(message, { status: 0 });
    if (cause !== undefined) this.cause = cause;
  }
}

export function errorForResponse(
  status: number,
  body: unknown,
  method: string,
  path: string,
  retryAfter: string | null,
): HoldedError {
  const message = extractMessage(body) ?? `Holded API request failed with status ${status}`;
  const base = { status, body, method, path };
  switch (status) {
    case 401: return new AuthenticationError(message, base);
    case 403: return new ForbiddenError(message, base);
    case 404: return new NotFoundError(message, base);
    case 422: return new ValidationError(message, base);
    case 429: return new RateLimitError(message, { ...base, retryAfterSeconds: retryAfter === null ? null : Number(retryAfter) });
    default:
      if (status >= 500) return new ServerError(message, base);
      return new HoldedError(message, base);
  }
}

function extractMessage(body: unknown): string | null {
  if (typeof body === "string" && body.length > 0) return body;
  if (body && typeof body === "object") {
    const rec = body as Record<string, unknown>;
    for (const key of ["message", "error", "detail", "title"]) {
      if (typeof rec[key] === "string") return rec[key] as string;
    }
  }
  return null;
}
