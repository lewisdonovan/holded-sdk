import type { HoldedClient } from "../client.js";
import { paginate, type ListResponse } from "../pagination.js";
import type { DocumentCreate, DocumentRead } from "../types/common.js";

export interface ListDocumentsQuery {
  contact_id?: string;
  limit?: number;
  cursor?: string;
  [key: string]: string | number | boolean | undefined;
}

export interface DocumentResourceConfig {
  path: string;
  /** Some list endpoints return a bare array; paginate handles both. */
}

export class DocumentResource {
  constructor(
    private readonly client: HoldedClient,
    private readonly config: DocumentResourceConfig,
  ) {}

  async list(query: ListDocumentsQuery = {}): Promise<ListResponse<DocumentRead>> {
    return this.client.listPage<DocumentRead>(this.config.path, query as Record<string, string | number | boolean | null | undefined>);
  }

  async *listAll(query: Omit<ListDocumentsQuery, "cursor"> = {}): AsyncGenerator<DocumentRead> {
    yield* paginate<DocumentRead>(async (cursor) => this.list({ ...query, ...(cursor ? { cursor } : {}) }));
  }

  async collectAll(query: Omit<ListDocumentsQuery, "cursor"> = {}): Promise<DocumentRead[]> {
    const out: DocumentRead[] = [];
    for await (const doc of this.listAll(query)) out.push(doc);
    return out;
  }

  get(id: string): Promise<DocumentRead> {
    return this.client.request<DocumentRead>("GET", `${this.config.path}/${encodeURIComponent(id)}`);
  }

  create(data: DocumentCreate): Promise<{ id: string }> {
    return this.client.request<{ id: string }>("POST", this.config.path, { body: data });
  }

  update(id: string, data: Partial<DocumentCreate>): Promise<unknown> {
    return this.client.request("PUT", `${this.config.path}/${encodeURIComponent(id)}`, { body: data });
  }

  remove(id: string): Promise<void> {
    return this.client.requestVoid("DELETE", `${this.config.path}/${encodeURIComponent(id)}`);
  }

  /** Record a payment against a document. Endpoint shape varies by document type. */
  recordPayment(id: string, data: Record<string, unknown>): Promise<unknown> {
    return this.client.request("POST", `${this.config.path}/${encodeURIComponent(id)}/payments`, { body: data });
  }
}
