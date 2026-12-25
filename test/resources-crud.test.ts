import { describe, expect, it } from "vitest";
import { HoldedClient } from "../src/client.js";
import { ContactsResource } from "../src/resources/contacts.js";
import { DocumentResource } from "../src/resources/documents.js";
import { ProductsResource } from "../src/resources/products.js";
import { PaymentsResource, TreasuryAccountsResource } from "../src/resources/treasury.js";
import { LedgerEntriesResource, AccountingAccountsResource } from "../src/resources/accounting.js";
import { DealsResource } from "../src/resources/crm.js";
import { ProjectsResource } from "../src/resources/projects.js";
import { EmployeesResource } from "../src/resources/team.js";

/** Client that answers every call with a canned success; records methods+URLs. */
function echoClient() {
  const seen: string[] = [];
  const fetchImpl = (async (url: string, init?: RequestInit) => {
    seen.push(`${init?.method ?? "GET"} ${url}`);
    const isDelete = init?.method === "DELETE";
    return new Response(isDelete ? null : JSON.stringify({ id: "x1", items: [] }), { status: isDelete ? 204 : 200 });
  }) as typeof fetch;
  return { client: new HoldedClient({ apiKey: "test-api-key", fetch: fetchImpl }), seen };
}

describe("resource CRUD sweep", () => {
  it("exercises every resource method", async () => {
    const { client, seen } = echoClient();
    await new ContactsResource(client).collectAll();
    await new ContactsResource(client).listAll().next();
    await new ProductsResource(client).collectAll();
    await new ProductsResource(client).update("1", { name: "n" });
    await new ProductsResource(client).remove("1");
    await new DocumentResource(client, { path: "/api/v2/invoices" }).get("1");
    await new DocumentResource(client, { path: "/api/v2/invoices" }).update("1", { notes: "n" });
    await new DocumentResource(client, { path: "/api/v2/invoices" }).remove("1");
    await new DocumentResource(client, { path: "/api/v2/invoices" }).recordPayment("1", { amount: "1" });
    await new DocumentResource(client, { path: "/api/v2/estimates" }).list();
    await new DocumentResource(client, { path: "/api/v2/sales-orders" }).list();
    await new PaymentsResource(client).get("1");
    await new PaymentsResource(client).create({ amount: "1" });
    await new PaymentsResource(client).update("1", { amount: "2" });
    await new PaymentsResource(client).remove("1");
    await new TreasuryAccountsResource(client).list();
    await new TreasuryAccountsResource(client).get("1");
    await new TreasuryAccountsResource(client).create({ name: "Main" });
    await new TreasuryAccountsResource(client).update("1", { name: "Main 2" });
    await new TreasuryAccountsResource(client).remove("1");
    await new TreasuryAccountsResource(client).movements("1");
    await new LedgerEntriesResource(client).get("1");
    await new LedgerEntriesResource(client).create({ date: "2024-01-15", lines: [] });
    await new LedgerEntriesResource(client).update("1", { notes: "n" });
    await new LedgerEntriesResource(client).remove("1");
    await new LedgerEntriesResource(client).listAll().next();
    await new AccountingAccountsResource(client).collectAll();
    await new AccountingAccountsResource(client).create({ number: 4300 });
    await new DealsResource(client).get("1");
    await new DealsResource(client).create({ name: "Deal" });
    await new DealsResource(client).update("1", { name: "Deal 2" });
    await new DealsResource(client).remove("1");
    await new DealsResource(client).listAll().next();
    await new ProjectsResource(client).get("1");
    await new ProjectsResource(client).create({ name: "P" });
    await new ProjectsResource(client).update("1", { name: "P2" });
    await new ProjectsResource(client).remove("1");
    await new ProjectsResource(client).listAll().next();
    await new EmployeesResource(client).listAll().next();
    expect(seen.length).toBeGreaterThan(30);
    expect(seen).toContain("GET https://api.holded.com/api/v2/treasury/accounts/1/movements");
    expect(seen).toContain("POST https://api.holded.com/api/v2/invoices/1/payments");
  });
});
