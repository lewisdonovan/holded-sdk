import type { HoldedClient } from "../client.js";
import { collectAll, paginate, type ListResponse } from "../pagination.js";
import type { Contact, ContactCreate, ContactUpdate } from "../types/contacts.js";

export interface ListContactsQuery {
  phone?: string;
  mobile?: string;
  email?: string;
  cursor?: string;
  limit?: number;
}

export class ContactsResource {
  constructor(private readonly client: HoldedClient) {}

  async list(query: ListContactsQuery = {}): Promise<ListResponse<Contact>> {
    const { cursor, ...rest } = query;
    return this.client.listPage<Contact>("/api/v2/contacts", { ...rest, ...(cursor ? { cursor } : {}) });
  }

  async *listAll(query: Omit<ListContactsQuery, "cursor"> = {}): AsyncGenerator<Contact> {
    yield* paginate<Contact>(async (cursor) => this.list({ ...query, ...(cursor ? { cursor } : {}) }));
  }

  async collectAll(query: Omit<ListContactsQuery, "cursor"> = {}): Promise<Contact[]> {
    return collectAll(async (cursor) => this.list({ ...query, ...(cursor ? { cursor } : {}) }));
  }

  get(id: string): Promise<Contact> {
    return this.client.request<Contact>("GET", `/api/v2/contacts/${encodeURIComponent(id)}`);
  }

  create(data: ContactCreate): Promise<{ id: string }> {
    return this.client.request<{ id: string }>("POST", "/api/v2/contacts", { body: data });
  }

  update(id: string, data: ContactUpdate): Promise<unknown> {
    return this.client.request("PUT", `/api/v2/contacts/${encodeURIComponent(id)}`, { body: data });
  }

  remove(id: string): Promise<void> {
    return this.client.requestVoid("DELETE", `/api/v2/contacts/${encodeURIComponent(id)}`);
  }
}

