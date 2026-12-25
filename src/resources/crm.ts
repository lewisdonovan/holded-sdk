import type { HoldedClient } from "../client.js";
import { paginate, type ListResponse } from "../pagination.js";
import type { Deal, DealCreate, DealUpdate } from "../types/crm.js";

export interface ListDealsQuery {
  funnel_id?: string;
  stage_id?: string;
  status?: string;
  cursor?: string;
  limit?: number;
}

export class DealsResource {
  constructor(private readonly client: HoldedClient) {}

  async list(query: ListDealsQuery = {}): Promise<ListResponse<Deal>> {
    return this.client.listPage<Deal>("/api/v2/crm/deals", query as Record<string, string | number | boolean | null | undefined>);
  }

  async *listAll(query: Omit<ListDealsQuery, "cursor"> = {}): AsyncGenerator<Deal> {
    yield* paginate<Deal>(async (cursor) => this.list({ ...query, ...(cursor ? { cursor } : {}) }));
  }

  get(id: string): Promise<Deal> {
    return this.client.request<Deal>("GET", `/api/v2/crm/deals/${encodeURIComponent(id)}`);
  }

  create(data: DealCreate): Promise<{ id: string }> {
    return this.client.request<{ id: string }>("POST", "/api/v2/crm/deals", { body: data });
  }

  update(id: string, data: DealUpdate): Promise<unknown> {
    return this.client.request("PUT", `/api/v2/crm/deals/${encodeURIComponent(id)}`, { body: data });
  }

  remove(id: string): Promise<void> {
    return this.client.requestVoid("DELETE", `/api/v2/crm/deals/${encodeURIComponent(id)}`);
  }
}
