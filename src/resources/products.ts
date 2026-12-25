import type { HoldedClient } from "../client.js";
import { paginate, type ListResponse } from "../pagination.js";
import type { Product, ProductCreate, ProductUpdate } from "../types/products.js";

export interface ListProductsQuery {
  name?: string;
  cursor?: string;
  limit?: number;
}

export class ProductsResource {
  constructor(private readonly client: HoldedClient) {}

  async list(query: ListProductsQuery = {}): Promise<ListResponse<Product>> {
    return this.client.listPage<Product>("/api/v2/products", query as Record<string, string | number | boolean | null | undefined>);
  }

  async *listAll(query: Omit<ListProductsQuery, "cursor"> = {}): AsyncGenerator<Product> {
    yield* paginate<Product>(async (cursor) => this.list({ ...query, ...(cursor ? { cursor } : {}) }));
  }

  async collectAll(query: Omit<ListProductsQuery, "cursor"> = {}): Promise<Product[]> {
    const out: Product[] = [];
    for await (const p of this.listAll(query)) out.push(p);
    return out;
  }

  get(id: string): Promise<Product> {
    return this.client.request<Product>("GET", `/api/v2/products/${encodeURIComponent(id)}`);
  }

  create(data: ProductCreate): Promise<{ id: string }> {
    return this.client.request<{ id: string }>("POST", "/api/v2/products", { body: data });
  }

  update(id: string, data: ProductUpdate): Promise<unknown> {
    return this.client.request("PUT", `/api/v2/products/${encodeURIComponent(id)}`, { body: data });
  }

  remove(id: string): Promise<void> {
    return this.client.requestVoid("DELETE", `/api/v2/products/${encodeURIComponent(id)}`);
  }
}
