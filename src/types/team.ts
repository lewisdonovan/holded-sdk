export interface EmployeeAddress {
  address?: string;
  city?: string;
  postal_code?: string;
  province?: string;
  country?: string;
}

export interface Employee {
  id: string;
  holded_user_id?: string;
  name?: string;
  last_name?: string;
  full_name?: string;
  date_of_birth?: string;
  nationality?: string;
  social_security_number?: string;
  academic_level?: string;
  languages?: string[];
  main_language?: string;
  code?: string;
  gender?: string;
  email?: string;
  secondary_email?: string;
  phone?: string;
  mobile?: string;
  address?: EmployeeAddress;
  team_ids?: string[];
  workplace_id?: string;
  iban?: string;
  notes?: string;
  current_contract?: Record<string, unknown>;
  reporting_to?: string;
  [key: string]: unknown;
}
