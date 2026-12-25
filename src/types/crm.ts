export interface CrmPerson {
  id?: string;
  name?: string;
  [key: string]: unknown;
}

export interface Deal {
  id: string;
  name?: string;
  funnel_id?: string;
  stage_id?: string;
  status?: string;
  amount?: string;
  currency?: string;
  expected_close_date?: string;
  owner?: CrmPerson;
  creator_id?: string;
  person?: CrmPerson;
  company?: CrmPerson;
  tags?: string[];
  hot?: boolean;
  probability?: number;
  lost_reason_id?: string;
  lost_note?: string;
  closed_at?: string;
  created_at?: string;
  stage_entered_at?: string;
  is_rotting?: boolean;
  custom_fields?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface DealCreate {
  name?: string;
  funnel_id?: string;
  stage_id?: string;
  amount?: string;
  currency?: string;
  expected_close_date?: string;
  owner_id?: string;
  person_id?: string;
  company_id?: string;
  tags?: string[];
  hot?: boolean;
  probability?: number;
  custom_fields?: Array<{ field: string; value: unknown }>;
  [key: string]: unknown;
}

export type DealUpdate = Partial<DealCreate>;
