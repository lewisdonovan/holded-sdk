import { HoldedClient } from "../src/client.js";

/** Build a client whose fetch serves queued responses; records every call. */
export function mockClient(responses: Array<{ status: number; body: unknown; headers?: Record<string, string> }>, opts: { maxRetries?: number } = {}) {
  const calls: Array<{ url: string; init: RequestInit }> = [];
  const queue = [...responses];
  const fetchImpl = (async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), init: init ?? {} });
    const next = queue.shift();
    if (!next) throw new Error("mock fetch exhausted");
    return new Response(next.status === 204 || next.status === 205 ? null : typeof next.body === "string" ? next.body : JSON.stringify(next.body), {
      status: next.status,
      headers: { "content-type": "application/json", ...(next.headers ?? {}) },
    });
  }) as typeof fetch;
  const client = new HoldedClient({
    apiKey: "test-api-key",
    fetch: fetchImpl,
    sleep: async () => undefined,
    random: () => 0,
    retryBaseDelayMs: 1,
    maxRetries: opts.maxRetries ?? 3,
  });
  return { client, calls };
}
