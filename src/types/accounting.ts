export interface LedgerEntryLine {
  account?: number | string;
  description?: string;
  debit?: string;
  credit?: string;
  tags?: string[];
  [key: string]: unknown;
}

export interface LedgerEntry {
  id: string;
  entry_number?: number;
  line?: number;
  date?: string;
  type?: string;
  description?: string;
  doc_description?: string;
  account?: number | string;
  debit?: string;
  credit?: string;
  tags?: string[];
  checked?: boolean;
  lines?: LedgerEntryLine[];
  [key: string]: unknown;
}

export interface LedgerEntryCreate {
  date?: string;
  notes?: string;
  contact_id?: string;
  lines?: LedgerEntryLine[];
  [key: string]: unknown;
}

export type LedgerEntryUpdate = Partial<LedgerEntryCreate>;

export interface AccountingAccount {
  id: string;
  color?: string;
  number?: number;
  name?: string;
  description?: string;
  group?: string;
  debit?: string;
  credit?: string;
  balance?: string;
  archived?: boolean;
  non_deductible?: boolean;
  [key: string]: unknown;
}

export interface AccountingAccountCreate {
  number?: number;
  name?: string;
  description?: string;
  group?: string;
  color?: string;
  non_deductible?: boolean;
  [key: string]: unknown;
}
