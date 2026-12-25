import { describe, expect, it } from "vitest";
import { escapeCsvField, toCsv } from "../src/csv.js";
import { exportData } from "../src/export.js";
import { mockClient } from "./helpers.js";

describe("csv", () => {
  it("escapes quotes, commas and newlines", () => {
    expect(escapeCsvField('a,"b"')).toBe('"a,""b"""');
    expect(escapeCsvField("plain")).toBe("plain");
    expect(escapeCsvField(null)).toBe("");
    expect(escapeCsvField({ a: 1 })).toBe('"{""a"":1}"');
    expect(toCsv([{ id: "1", name: "Acme, S.L." }])).toBe('id,name\r\n1,"Acme, S.L."\r\n');
    expect(toCsv([])).toBe("\r\n");
  });
});

describe("exportData", () => {
  it("exports contacts as JSON and CSV with flattened columns", async () => {
    const contact = { id: "1", name: "Acme", email: "h@a.example", type: "client", extra: "drop" };
    void mockClient;
    const source = { contacts: { collectAll: async () => [contact] }, invoices: { collectAll: async () => [] }, products: { collectAll: async () => [] } } as never;
    const json = await exportData(source, "contacts", { format: "json" });
    expect(json.count).toBe(1);
    expect(JSON.parse(json.content)).toEqual([{ id: "1", name: "Acme", email: "h@a.example", phone: null, mobile: null, vat_number: null, trade_name: null, type: "client", code: null }]);
    const csv = await exportData(source, "contacts", { format: "csv" });
    expect(csv.content.split("\r\n")[1]).toContain("Acme");
  });
});
