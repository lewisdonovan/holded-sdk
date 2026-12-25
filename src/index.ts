export * from "./client.js";
export * from "./errors.js";
export * from "./pagination.js";
export * from "./csv.js";
export * from "./export.js";
export * from "./resources/contacts.js";
export * from "./resources/documents.js";
export * from "./resources/products.js";
export * from "./resources/treasury.js";
export * from "./resources/accounting.js";
export * from "./resources/crm.js";
export * from "./resources/projects.js";
export * from "./resources/team.js";
export * from "./types/common.js";
export * from "./types/contacts.js";
export * from "./types/products.js";
export * from "./types/treasury.js";
export * from "./types/accounting.js";
export * from "./types/crm.js";
export * from "./types/projects.js";
export * from "./types/team.js";
import { HoldedClient } from "./client.js";
import { ContactsResource } from "./resources/contacts.js";
import { DocumentResource } from "./resources/documents.js";
import { ProductsResource } from "./resources/products.js";
import { PaymentsResource, TreasuryAccountsResource } from "./resources/treasury.js";
import { LedgerEntriesResource, AccountingAccountsResource } from "./resources/accounting.js";
import { DealsResource } from "./resources/crm.js";
import { ProjectsResource } from "./resources/projects.js";
import { EmployeesResource } from "./resources/team.js";
import type { HoldedClientOptions } from "./client.js";

/** Facade over every Holded resource. Create one per API key. */
export class Holded {
  readonly client: HoldedClient;
  readonly contacts: ContactsResource;
  readonly invoices: DocumentResource;
  readonly estimates: DocumentResource;
  readonly salesOrders: DocumentResource;
  readonly products: ProductsResource;
  readonly payments: PaymentsResource;
  readonly treasuryAccounts: TreasuryAccountsResource;
  readonly ledgerEntries: LedgerEntriesResource;
  readonly accountingAccounts: AccountingAccountsResource;
  readonly deals: DealsResource;
  readonly projects: ProjectsResource;
  readonly employees: EmployeesResource;

  constructor(options: HoldedClientOptions) {
    this.client = new HoldedClient(options);
    this.contacts = new ContactsResource(this.client);
    this.invoices = new DocumentResource(this.client, { path: "/api/v2/invoices" });
    this.estimates = new DocumentResource(this.client, { path: "/api/v2/estimates" });
    this.salesOrders = new DocumentResource(this.client, { path: "/api/v2/sales-orders" });
    this.products = new ProductsResource(this.client);
    this.payments = new PaymentsResource(this.client);
    this.treasuryAccounts = new TreasuryAccountsResource(this.client);
    this.ledgerEntries = new LedgerEntriesResource(this.client);
    this.accountingAccounts = new AccountingAccountsResource(this.client);
    this.deals = new DealsResource(this.client);
    this.projects = new ProjectsResource(this.client);
    this.employees = new EmployeesResource(this.client);
  }
}
