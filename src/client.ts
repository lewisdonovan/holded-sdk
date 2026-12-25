import { HoldedError, NetworkError, errorForResponse } from "./errors.js";
import type { ListResponse } from "./pagination.js";

export interface HoldedClientOptions {
  apiKey: string;
  /** Defaults to https://api.holded.com */
  baseUrl?: string;
  /** Fetch implementation. Defaults to the global fetch. Injectable for tests. */
  fetch?: typeof fetch;
  /** Max retries for 429 / 5xx / network errors. Defaults to 3. */
  maxRetries?: number;
  /** Base backoff delay in ms. Defaults to 200. */
  retryBaseDelayMs?: number;
  /** Sleep function. Injectable for tests. */
  sleep?: (ms: number) => Promise<void>;
  /** Random source for jitter, 0..1. Injectable for tests. */
  random?: () => number;
  timeoutMs?: number;
}

export interface RequestOptions {
  query?: Record<string, string | number | boolean | null | undefined | Array<string | number>>;
  body?: unknown;
  headers?: Record<string, string>;
  /** Retry this request even if it is not idempotent (POST/PATCH). Defaults to true for 429, false for 5xx. */
  retryNonIdempotent?: boolean;
}

const IDEMPOTENT = new Set(["GET", "PUT", "DELETE", "HEAD"]);
const defaultSleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export class HoldedClient {
  readonly apiKey: string;
  readonly baseUrl: string;
  private readonly fetchImpl: typeof fetch;
  private readonly maxRetries: number;
  private readonly retryBaseDelayMs: number;
  private readonly sleep: (ms: number) => Promise<void>;
  private readonly random: () => number;
  private readonly timeoutMs: number;

  constructor(options: HoldedClientOptions) {
    if (!options.apiKey) throw new Error("HoldedClient requires an apiKey");
    this.apiKey = options.apiKey;
    this.baseUrl = (options.baseUrl ?? "https://api.holded.com").replace(/\/$/, "");
    this.fetchImpl = options.fetch ?? globalThis.fetch;
    this.maxRetries = options.maxRetries ?? 3;
    this.retryBaseDelayMs = options.retryBaseDelayMs ?? 200;
    this.sleep = options.sleep ?? defaultSleep;
    this.random = options.random ?? Math.random;
    this.timeoutMs = options.timeoutMs ?? 30_000;
  }

  async request<T>(method: string, path: string, options: RequestOptions = {}): Promise<T> {
    const url = this.buildUrl(path, options.query);
    let attempt = 0;
    for (;;) {
      try {
        return await this.attempt<T>(method, url, options);
      } catch (err) {
        const retryable = this.isRetryable(err, method, options);
        if (!retryable || attempt >= this.maxRetries) throw err;
        attempt += 1;
        await this.sleep(this.backoffMs(attempt, err));
      }
    }
  }

  async requestVoid(method: string, path: string, options: RequestOptions = {}): Promise<void> {
    await this.request<unknown>(method, path, options);
  }

  /** Fetch one page of a cursor-paginated list. */
  async listPage<T>(path: string, query: Record<string, string | number | boolean | null | undefined | Array<string | number>> = {}): Promise<ListResponse<T>> {
    return this.request<ListResponse<T>>("GET", path, { query });
  }

  private async attempt<T>(method: string, url: string, options: RequestOptions): Promise<T> {
    let response: Response;
    try {
      response = await this.fetchImpl(url, {
        method,
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          Accept: "application/json",
          ...(options.body !== undefined ? { "Content-Type": "application/json" } : {}),
          ...options.headers,
        },
        ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
        ...(this.timeoutMs > 0 ? { signal: AbortSignal.timeout(this.timeoutMs) } : {}),
      });
    } catch (cause) {
      throw new NetworkError(`Holded API request failed: ${cause instanceof Error ? cause.message : String(cause)}`, cause);
    }
    const text = await response.text();
    let body: unknown = null;
    if (text.length > 0) {
      try { body = JSON.parse(text); } catch { body = text; }
    }
    if (!response.ok) {
      throw errorForResponse(response.status, body, method, url, response.headers.get("retry-after"));
    }
    return body as T;
  }

  private isRetryable(err: unknown, method: string, options: RequestOptions): boolean {
    if (err instanceof NetworkError) return true;
    if (!(err instanceof HoldedError)) return false;
    if (err.status === 429) return true;
    if (err.status >= 500) return IDEMPOTENT.has(method) || options.retryNonIdempotent === true;
    return false;
  }

  private backoffMs(attempt: number, err: unknown): number {
    if (err instanceof HoldedError && "retryAfterSeconds" in err) {
      const seconds = (err as { retryAfterSeconds: number | null }).retryAfterSeconds;
      if (typeof seconds === "number" && Number.isFinite(seconds) && seconds >= 0) return seconds * 1000;
    }
    const exponential = this.retryBaseDelayMs * 2 ** (attempt - 1);
    return exponential + this.random() * this.retryBaseDelayMs;
  }

  private buildUrl(path: string, query: RequestOptions["query"]): string {
    const url = new URL(`${this.baseUrl}${path.startsWith("/") ? path : `/${path}`}`);
    if (query) {
      for (const [key, value] of Object.entries(query)) {
        if (value === null || value === undefined) continue;
        if (Array.isArray(value)) {
          for (const v of value) url.searchParams.append(key, String(v));
        } else {
          url.searchParams.append(key, String(value));
        }
      }
    }
    return url.toString();
  }
}
