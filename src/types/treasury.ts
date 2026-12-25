export interface TreasuryAccount {
  id: string;
  name?: string;
  type?: string;
  currency?: string;
  balance?: string;
  iban?: string;
  bic?: string;
  account_number?: string;
  creditor_id?: string;
  issuer_id?: string;
  archived?: boolean;
  synced_at?: string;
  transactions_pending_to_reconcile?: number;
  [key: string]: unknown;
}

export type TreasuryAccountCreate = Omit<TreasuryAccount, "id" | "synced_at" | "transactions_pending_to_reconcile">;
export type TreasuryAccountUpdate = Partial<TreasuryAccountCreate>;

export interface Payment {
  id: string;
  bank_account_id?: string;
  contact_id?: string;
  contact_name?: string;
  amount?: string;
  description?: string;
  date?: string;
  status?: string;
  reconciliation_status?: string;
  total_documents?: string;
  total_transactions?: string;
  total_advance?: string;
  document_type?: string;
  document_id?: string;
  type?: string;
  [key: string]: unknown;
}

export interface PaymentCreate {
  type?: string;
  amount?: string;
  date?: string;
  bank_account_id?: string;
  contact_id?: string;
  description?: string;
  [key: string]: unknown;
}

export type PaymentUpdate = Partial<PaymentCreate> & { id?: string };

export interface TreasuryMovement {
  id: string;
  date?: string;
  description?: string;
  amount?: string;
  [key: string]: unknown;
}
