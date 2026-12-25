import { describe, expect, it } from "vitest";
import { HoldedClient } from "../src/client.js";
import { AuthenticationError, ForbiddenError, HoldedError, NotFoundError, RateLimitError, ServerError, ValidationError } from "../src/errors.js";
import { mockClient } from "./helpers.js";

describe("HoldedClient", () => {
  it("sends Bearer auth and parses JSON", async () => {
    const { client, calls } = mockClient([{ status: 200, body: { id: "1" } }]);
    await expect(client.request("GET", "/api/v2/contacts/1")).resolves.toEqual({ id: "1" });
    expect(calls[0]?.init.headers).toMatchObject({ Authorization: "Bearer test-api-key", Accept: "application/json" });
    expect(calls[0]?.url).toBe("https://api.holded.com/api/v2/contacts/1");
  });

  it("serialises query params and skips null/undefined", async () => {
    const { client, calls } = mockClient([{ status: 200, body: { items: [] } }]);
    await client.listPage("/api/v2/contacts", { limit: 5, tag: ["a", "b"], skip: undefined, no: null });
    expect(calls[0]?.url).toBe("https://api.holded.com/api/v2/contacts?limit=5&tag=a&tag=b");
  });

  it("maps status codes to typed errors", async () => {
    const cases: Array<[number, new (...args: never[]) => Error]> = [
      [401, AuthenticationError], [403, ForbiddenError], [404, NotFoundError],
      [422, ValidationError], [429, RateLimitError], [500, ServerError], [400, HoldedError],
    ];
    for (const [status, cls] of cases) {
      const { client } = mockClient([{ status, body: { message: `err ${status}` } }], { maxRetries: 0 });
      await expect(client.request("GET", "/x")).rejects.toBeInstanceOf(cls);
    }
  });

  it("extracts message and retry-after", async () => {
    const { client } = mockClient([{ status: 429, body: { message: "slow down" }, headers: { "retry-after": "7" } }], { maxRetries: 0 });
    await expect(client.request("GET", "/x")).rejects.toMatchObject({ message: "slow down", retryAfterSeconds: 7 });
  });

  it("retries 429 then succeeds", async () => {
    const { client, calls } = mockClient([
      { status: 429, body: {}, headers: { "retry-after": "0" } },
      { status: 200, body: { ok: true } },
    ]);
    await expect(client.request("GET", "/x")).resolves.toEqual({ ok: true });
    expect(calls).toHaveLength(2);
  });

  it("retries 5xx on GET but not POST by default", async () => {
    const get = mockClient([{ status: 503, body: {} }, { status: 200, body: { ok: 1 } }]);
    await get.client.request("GET", "/x");
    expect(get.calls).toHaveLength(2);
    const post = mockClient([{ status: 503, body: {} }]);
    await expect(post.client.request("POST", "/x", { body: {} })).rejects.toBeInstanceOf(ServerError);
    expect(post.calls).toHaveLength(1);
  });

  it("stops after maxRetries", async () => {
    const { client, calls } = mockClient(Array.from({ length: 5 }, () => ({ status: 500, body: {} })));
    await expect(client.request("GET", "/x")).rejects.toBeInstanceOf(ServerError);
    expect(calls).toHaveLength(4); // initial + 3 retries
  });

  it("wraps fetch failures as NetworkError and retries", async () => {
    let attempts = 0;
    const client = new HoldedClient({
      apiKey: "k",
      fetch: (async () => { attempts += 1; if (attempts < 2) throw new TypeError("boom"); return new Response("{}", { status: 200 }); }) as typeof fetch,
      sleep: async () => undefined,
    });
    await expect(client.request("GET", "/x")).resolves.toEqual({});
    expect(attempts).toBe(2);
  });

  it("requires an apiKey and joins baseUrl", () => {
    expect(() => new HoldedClient({ apiKey: "" })).toThrow(/apiKey/);
    const { client } = mockClient([{ status: 200, body: null }]);
    expect(client.baseUrl).toBe("https://api.holded.com");
  });

  it("requestVoid resolves on empty 204", async () => {
    const { client } = mockClient([{ status: 204, body: "" }]);
    await expect(client.requestVoid("DELETE", "/x/1")).resolves.toBeUndefined();
  });
});
