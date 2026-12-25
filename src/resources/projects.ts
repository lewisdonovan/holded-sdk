import type { HoldedClient } from "../client.js";
import { paginate, type ListResponse } from "../pagination.js";
import type { Project, ProjectCreate, ProjectUpdate } from "../types/projects.js";

export interface ListProjectsQuery {
  status?: string;
  text?: string;
  archived?: boolean;
  cursor?: string;
  limit?: number;
}

export class ProjectsResource {
  constructor(private readonly client: HoldedClient) {}

  async list(query: ListProjectsQuery = {}): Promise<ListResponse<Project>> {
    return this.client.listPage<Project>("/api/v2/projects/projects", query as Record<string, string | number | boolean | null | undefined>);
  }

  async *listAll(query: Omit<ListProjectsQuery, "cursor"> = {}): AsyncGenerator<Project> {
    yield* paginate<Project>(async (cursor) => this.list({ ...query, ...(cursor ? { cursor } : {}) }));
  }

  get(id: string): Promise<Project> {
    return this.client.request<Project>("GET", `/api/v2/projects/projects/${encodeURIComponent(id)}`);
  }

  create(data: ProjectCreate): Promise<{ id: string }> {
    return this.client.request<{ id: string }>("POST", "/api/v2/projects/projects", { body: data });
  }

  update(id: string, data: ProjectUpdate): Promise<unknown> {
    return this.client.request("PUT", `/api/v2/projects/projects/${encodeURIComponent(id)}`, { body: data });
  }

  remove(id: string): Promise<void> {
    return this.client.requestVoid("DELETE", `/api/v2/projects/projects/${encodeURIComponent(id)}`);
  }
}
