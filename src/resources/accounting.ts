import type { HoldedClient } from "../client.js";
import { paginate, type ListResponse } from "../pagination.js";
import type { AccountingAccount, AccountingAccountCreate, LedgerEntry, LedgerEntryCreate, LedgerEntryUpdate } from "../types/accounting.js";

export interface ListLedgerQuery {
  start_date?: string;
  end_date?: string;
  cursor?: string;
  limit?: number;
}

export class LedgerEntriesResource {
  constructor(private readonly client: HoldedClient) {}

  async list(query: ListLedgerQuery = {}): Promise<ListResponse<LedgerEntry>> {
    return this.client.listPage<LedgerEntry>("/api/v2/ledger-entries", query as Record<string, string | number | boolean | null | undefined>);
  }

  async *listAll(query: Omit<ListLedgerQuery, "cursor"> = {}): AsyncGenerator<LedgerEntry> {
    yield* paginate<LedgerEntry>(async (cursor) => this.list({ ...query, ...(cursor ? { cursor } : {}) }));
  }

  get(id: string): Promise<LedgerEntry> {
    return this.client.request<LedgerEntry>("GET", `/api/v2/ledger-entries/${encodeURIComponent(id)}`);
  }

  create(data: LedgerEntryCreate): Promise<{ id: string }> {
    return this.client.request<{ id: string }>("POST", "/api/v2/ledger-entries", { body: data });
  }

  update(id: string, data: LedgerEntryUpdate): Promise<unknown> {
    return this.client.request("PUT", `/api/v2/ledger-entries/${encodeURIComponent(id)}`, { body: data });
  }

  remove(id: string): Promise<void> {
    return this.client.requestVoid("DELETE", `/api/v2/ledger-entries/${encodeURIComponent(id)}`);
  }
}

export interface ListAccountingAccountsQuery {
  archived?: boolean;
  start_date?: string;
  end_date?: string;
}

export class AccountingAccountsResource {
  constructor(private readonly client: HoldedClient) {}

  async list(query: ListAccountingAccountsQuery = {}): Promise<ListResponse<AccountingAccount>> {
    return this.client.listPage<AccountingAccount>("/api/v2/accounting-accounts", query as Record<string, string | number | boolean | null | undefined>);
  }

  async collectAll(query: ListAccountingAccountsQuery = {}): Promise<AccountingAccount[]> {
    const out: AccountingAccount[] = [];
    for await (const a of paginate(async () => this.list(query))) out.push(a);
    return out;
  }

  create(data: AccountingAccountCreate): Promise<{ id: string }> {
    return this.client.request<{ id: string }>("POST", "/api/v2/accounting-accounts", { body: data });
  }
}
