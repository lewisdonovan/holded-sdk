import { describe, expect, it } from "vitest";
import { collectAll, normalizePage, paginate } from "../src/pagination.js";

describe("pagination", () => {
  it("normalises bare arrays and envelopes", () => {
    expect(normalizePage([1, 2])).toEqual({ items: [1, 2], cursor: null, hasMore: false });
    expect(normalizePage({ items: [1], cursor: "c2", has_more: true })).toEqual({ items: [1], cursor: "c2", hasMore: true });
    expect(normalizePage({ items: [] })).toEqual({ items: [], cursor: null, hasMore: false });
  });

  it("walks cursor pages", async () => {
    const pages: Record<string, { items: number[]; cursor?: string; has_more?: boolean }> = {
      start: { items: [1, 2], cursor: "c2", has_more: true },
      c2: { items: [3], cursor: null, has_more: false },
    };
    const seen: string[] = [];
    const out: number[] = [];
    for await (const n of paginate(async (cursor) => { seen.push(cursor ?? "start"); return pages[cursor ?? "start"]!; })) out.push(n);
    expect(out).toEqual([1, 2, 3]);
    expect(seen).toEqual(["start", "c2"]);
  });

  it("collectAll honours maxPages", async () => {
    let i = 0;
    const out = await collectAll(async () => ({ items: [++i], cursor: "next", has_more: true }), { maxPages: 2 });
    expect(out).toEqual([1, 2]);
  });

  it("stops when has_more is false even with a cursor", async () => {
    const out = await collectAll(async () => ({ items: [1], cursor: "stale", has_more: false }));
    expect(out).toEqual([1]);
  });
});
