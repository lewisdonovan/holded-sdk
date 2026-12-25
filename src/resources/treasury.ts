import type { HoldedClient } from "../client.js";
import { paginate, type ListResponse } from "../pagination.js";
import type { Payment, PaymentCreate, PaymentUpdate, TreasuryAccount, TreasuryAccountCreate, TreasuryAccountUpdate, TreasuryMovement } from "../types/treasury.js";

export interface ListPaymentsQuery {
  start_date?: string;
  end_date?: string;
  document_id?: string;
  cursor?: string;
  limit?: number;
}

export class PaymentsResource {
  constructor(private readonly client: HoldedClient) {}

  async list(query: ListPaymentsQuery = {}): Promise<ListResponse<Payment>> {
    return this.client.listPage<Payment>("/api/v2/payments", query as Record<string, string | number | boolean | null | undefined>);
  }

  async *listAll(query: Omit<ListPaymentsQuery, "cursor"> = {}): AsyncGenerator<Payment> {
    yield* paginate<Payment>(async (cursor) => this.list({ ...query, ...(cursor ? { cursor } : {}) }));
  }

  get(id: string): Promise<Payment> {
    return this.client.request<Payment>("GET", `/api/v2/payments/${encodeURIComponent(id)}`);
  }

  create(data: PaymentCreate): Promise<{ id: string }> {
    return this.client.request<{ id: string }>("POST", "/api/v2/payments", { body: data });
  }

  update(id: string, data: PaymentUpdate): Promise<unknown> {
    return this.client.request("PUT", `/api/v2/payments/${encodeURIComponent(id)}`, { body: data });
  }

  remove(id: string): Promise<void> {
    return this.client.requestVoid("DELETE", `/api/v2/payments/${encodeURIComponent(id)}`);
  }
}

export interface ListTreasuryAccountsQuery {
  cursor?: string;
  limit?: number;
  type?: string;
}

export class TreasuryAccountsResource {
  constructor(private readonly client: HoldedClient) {}

  async list(query: ListTreasuryAccountsQuery = {}): Promise<ListResponse<TreasuryAccount>> {
    return this.client.listPage<TreasuryAccount>("/api/v2/treasury/accounts", query as Record<string, string | number | boolean | null | undefined>);
  }

  async *listAll(query: Omit<ListTreasuryAccountsQuery, "cursor"> = {}): AsyncGenerator<TreasuryAccount> {
    yield* paginate<TreasuryAccount>(async (cursor) => this.list({ ...query, ...(cursor ? { cursor } : {}) }));
  }

  get(id: string): Promise<TreasuryAccount> {
    return this.client.request<TreasuryAccount>("GET", `/api/v2/treasury/accounts/${encodeURIComponent(id)}`);
  }

  create(data: TreasuryAccountCreate): Promise<{ id: string }> {
    return this.client.request<{ id: string }>("POST", "/api/v2/treasury/accounts", { body: data });
  }

  update(id: string, data: TreasuryAccountUpdate): Promise<unknown> {
    return this.client.request("PUT", `/api/v2/treasury/accounts/${encodeURIComponent(id)}`, { body: data });
  }

  remove(id: string): Promise<void> {
    return this.client.requestVoid("DELETE", `/api/v2/treasury/accounts/${encodeURIComponent(id)}`);
  }

  async movements(id: string, query: Record<string, string | number | boolean> = {}): Promise<ListResponse<TreasuryMovement>> {
    return this.client.listPage<TreasuryMovement>(`/api/v2/treasury/accounts/${encodeURIComponent(id)}/movements`, query as Record<string, string | number | boolean | null | undefined>);
  }
}
