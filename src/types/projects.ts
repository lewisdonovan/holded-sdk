export interface ProjectMember {
  user_id?: string;
  role?: string;
  [key: string]: unknown;
}

export interface ProjectBilling {
  mode?: string;
  hourly_price?: string;
  fixed_amount?: string;
  rate_basis?: string;
  budget?: string;
  [key: string]: unknown;
}

export interface ProjectSummary {
  total_tasks?: number;
  done_tasks?: number;
  hours?: string;
  spent?: string;
  estimated_hours?: string;
  [key: string]: unknown;
}

export interface Project {
  id: string;
  name?: string;
  description?: string;
  tags?: string[];
  code?: string;
  client?: { id?: string; name?: string };
  modules?: string[];
  start_date?: string;
  end_date?: string;
  members?: ProjectMember[];
  status?: string;
  status_source?: string;
  visibility?: string;
  archived_at?: string;
  billing?: ProjectBilling;
  summary?: ProjectSummary;
  version?: number;
  [key: string]: unknown;
}

export interface ProjectCreate {
  name?: string;
  code?: string;
  modules?: string[];
  start_date?: string;
  end_date?: string;
  client_id?: string;
  member_ids?: string[];
  visibility?: string;
  [key: string]: unknown;
}

export type ProjectUpdate = Partial<ProjectCreate>;
