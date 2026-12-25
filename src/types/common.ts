/** Money amounts are strings in the Holded API (e.g. "121.00"). Dates are ISO 8601. */
export type DateString = string;
export type TimestampString = string;
export type MoneyString = string;

export interface Address {
  address?: string;
  city?: string;
  postal_code?: string;
  province?: string;
  country?: string;
  country_code?: string;
  info?: string;
}

export interface ShippingAddress extends Address {
  name?: string;
  notes?: string;
  private_notes?: string;
}

export interface CustomField {
  field: string;
  value: string | string[] | number | boolean;
}

export interface DocumentLine {
  name?: string;
  type?: string;
  description?: string;
  product_id?: string;
  variant_id?: string;
  service_id?: string;
  units?: number | string;
  price?: MoneyString | string;
  discount?: number | string;
  taxes?: string[];
  tags?: string[];
  sku?: string;
  weight?: number | string;
  cost_price?: number | string;
  account?: string;
  project_id?: string;
  unit_type?: string;
  supplied?: boolean;
  retention?: number | string;
}

export interface DocumentLineRead extends DocumentLine {
  line_id?: string;
  tax?: string;
}

export interface DocumentCreate {
  contact_id?: string;
  contact_name?: string;
  description?: string;
  date?: DateString;
  due_date?: DateString;
  notes?: string;
  default_taxes?: boolean;
  body?: string;
  language?: string;
  currency?: string;
  currency_change?: number;
  items?: DocumentLine[];
  tags?: string[];
  custom_fields?: CustomField[];
  number?: string;
  number_line_id?: string;
  warehouse_id?: string;
  [key: string]: unknown;
}

export interface DocumentRead {
  id: string;
  document_number?: string;
  number?: string;
  contact_id?: string;
  contact_name?: string;
  description?: string;
  date?: DateString;
  due_date?: DateString;
  subtotal?: MoneyString;
  discount?: string;
  total?: MoneyString;
  tax?: MoneyString;
  currency?: string;
  currency_change?: string;
  status?: string;
  tags?: string[];
  pipeline_id?: string;
  lines?: DocumentLineRead[];
  notes?: string;
  language?: string;
  accounting_date?: DateString;
  approved_at?: TimestampString;
  draft?: boolean;
  custom_fields?: CustomField[];
  warehouse_id?: string;
  [key: string]: unknown;
}
