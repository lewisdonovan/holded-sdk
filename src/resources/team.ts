import type { HoldedClient } from "../client.js";
import { paginate, type ListResponse } from "../pagination.js";
import type { Employee } from "../types/team.js";

export interface ListEmployeesQuery {
  search?: string;
  cursor?: string;
  limit?: number;
}

export class EmployeesResource {
  constructor(private readonly client: HoldedClient) {}

  async list(query: ListEmployeesQuery = {}): Promise<ListResponse<Employee>> {
    return this.client.listPage<Employee>("/api/v2/employees", query as Record<string, string | number | boolean | null | undefined>);
  }

  async *listAll(query: Omit<ListEmployeesQuery, "cursor"> = {}): AsyncGenerator<Employee> {
    yield* paginate<Employee>(async (cursor) => this.list({ ...query, ...(cursor ? { cursor } : {}) }));
  }
}
