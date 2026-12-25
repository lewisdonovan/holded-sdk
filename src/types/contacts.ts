import type { Address, ShippingAddress } from "./common.js";

export type ContactType = "client" | "supplier" | "debtor" | "creditor" | "lead";

export interface ContactDefaults {
  sales_channel?: string;
  expenses_account?: string;
  due_days?: number;
  payment_day?: number;
  payment_method?: string;
  discount?: number;
  language?: string;
  currency?: string;
  sales_tax?: string[];
  purchases_tax?: string[];
  accumulate_in_form_347?: boolean;
  numbering_series?: Record<string, string>;
}

export interface Contact {
  id: string;
  custom_id?: string;
  name?: string;
  code?: string;
  vat_number?: string;
  trade_name?: string;
  is_person?: boolean;
  email?: string;
  mobile?: string;
  phone?: string;
  type?: ContactType | string;
  iban?: string;
  swift?: string;
  sepa_ref?: string;
  sepa_date?: string;
  tax_operation?: string;
  group_id?: string;
  tags?: string[];
  created_at?: string;
  updated_at?: string;
  bill_address?: Address;
  client_record?: { num?: number; name?: string };
  supplier_record?: { num?: number; name?: string };
  defaults?: ContactDefaults;
  shipping_addresses?: ShippingAddress[];
  social_networks?: Record<string, string>;
  [key: string]: unknown;
}

export type ContactCreate = Omit<Contact, "id" | "created_at" | "updated_at"> & { type?: ContactType[] | ContactType };
export type ContactUpdate = Partial<ContactCreate>;
