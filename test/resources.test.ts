import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { Holded } from "../src/index.js";
import { ContactsResource } from "../src/resources/contacts.js";
import { DocumentResource } from "../src/resources/documents.js";
import { ProductsResource } from "../src/resources/products.js";
import { PaymentsResource } from "../src/resources/treasury.js";
import { LedgerEntriesResource } from "../src/resources/accounting.js";
import { DealsResource } from "../src/resources/crm.js";
import { ProjectsResource } from "../src/resources/projects.js";
import { EmployeesResource } from "../src/resources/team.js";
import { mockClient } from "./helpers.js";

const load = (name: string) => JSON.parse(readFileSync(new URL(`./fixtures/${name}`, import.meta.url), "utf8")) as Record<string, unknown>;

describe("resources", () => {
  it("contacts hit v2 paths", async () => {
    const contact = load("contact.json");
    const { client, calls } = mockClient([
      { status: 200, body: { items: [contact], cursor: null, has_more: false } },
      { status: 200, body: contact },
      { status: 200, body: { id: contact.id } },
      { status: 200, body: {} },
      { status: 204, body: "" },
    ]);
    const contacts = new ContactsResource(client);
    await contacts.list({ email: "hola@acme.example" });
    await contacts.get(String(contact.id));
    await contacts.create({ name: "Acme" });
    await contacts.update(String(contact.id), { name: "Acme 2" });
    await contacts.remove(String(contact.id));
    expect(calls.map((c) => `${c.init.method} ${c.url}`)).toEqual([
      "GET https://api.holded.com/api/v2/contacts?email=hola%40acme.example",
      "GET https://api.holded.com/api/v2/contacts/507f1f77bcf86cd799439011",
      "POST https://api.holded.com/api/v2/contacts",
      "PUT https://api.holded.com/api/v2/contacts/507f1f77bcf86cd799439011",
      "DELETE https://api.holded.com/api/v2/contacts/507f1f77bcf86cd799439011",
    ]);
  });

  it("documents paginate and create invoices", async () => {
    const invoice = load("invoice.json");
    const { client } = mockClient([
      { status: 200, body: { items: [invoice], cursor: "c2", has_more: true } },
      { status: 200, body: { items: [], cursor: null, has_more: false } },
      { status: 200, body: { id: invoice.id } },
    ]);
    const invoices = new DocumentResource(client, { path: "/api/v2/invoices" });
    expect(await invoices.collectAll()).toHaveLength(1);
    await expect(invoices.create({ contact_id: "x", items: [] })).resolves.toEqual({ id: invoice.id });
  });

  it("other resources wire to documented paths", async () => {
    const { client, calls } = mockClient([
      { status: 200, body: { items: [load("product.json")], has_more: false } },
      { status: 200, body: load("product.json") },
      { status: 200, body: { id: "p1" } },
      { status: 200, body: { items: [load("payment.json")], has_more: false } },
      { status: 200, body: { items: [load("ledger-entry.json")], has_more: false } },
      { status: 200, body: { items: [], has_more: false } },
      { status: 200, body: { items: [], has_more: false } },
      { status: 200, body: { items: [], has_more: false } },
    ]);
    await new ProductsResource(client).list();
    await new ProductsResource(client).get("p1");
    await new ProductsResource(client).create({ name: "Widget" });
    await new PaymentsResource(client).list({ start_date: "2024-01-01" });
    await new LedgerEntriesResource(client).list();
    await new DealsResource(client).list();
    await new ProjectsResource(client).list();
    await new EmployeesResource(client).list();
    expect(calls.map((c) => c.url)).toEqual([
      "https://api.holded.com/api/v2/products",
      "https://api.holded.com/api/v2/products/p1",
      "https://api.holded.com/api/v2/products",
      "https://api.holded.com/api/v2/payments?start_date=2024-01-01",
      "https://api.holded.com/api/v2/ledger-entries",
      "https://api.holded.com/api/v2/crm/deals",
      "https://api.holded.com/api/v2/projects/projects",
      "https://api.holded.com/api/v2/employees",
    ]);
    expect(new Holded({ apiKey: "k" }).invoices).toBeInstanceOf(DocumentResource);
  });
});
