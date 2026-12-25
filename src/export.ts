import type { ContactsResource } from "./resources/contacts.js";
import type { DocumentResource } from "./resources/documents.js";
import type { ProductsResource } from "./resources/products.js";

export interface ExportSource {
  contacts: ContactsResource;
  invoices: DocumentResource;
  products: ProductsResource;
}
import { toCsv } from "./csv.js";

export type ExportKind = "contacts" | "invoices" | "products";
export type ExportFormat = "csv" | "json";

export interface ExportOptions {
  format: ExportFormat;
  limit?: number;
  /** Query params forwarded to the resource list call. */
  query?: Record<string, string | number | boolean>;
}

export interface ExportResult {
  kind: ExportKind;
  format: ExportFormat;
  count: number;
  content: string;
}

const CONTACT_COLUMNS = ["id", "name", "email", "phone", "mobile", "vat_number", "trade_name", "type", "code"] as const;
const INVOICE_COLUMNS = ["id", "document_number", "contact_id", "contact_name", "date", "due_date", "total", "tax", "currency", "status"] as const;
const PRODUCT_COLUMNS = ["id", "name", "sku", "barcode", "price", "cost", "stock", "has_stock", "for_sale", "for_purchase", "archived"] as const;

function flatten<T extends Record<string, unknown>>(row: T, columns: readonly string[]): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const col of columns) out[col] = row[col] ?? null;
  return out;
}

/** Export contacts, invoices or products as CSV or JSON. All pages are fetched. */
export async function exportData(holded: ExportSource, kind: ExportKind, options: ExportOptions): Promise<ExportResult> {
  let rows: Record<string, unknown>[] = [];
  if (kind === "contacts") {
    const items = await holded.contacts.collectAll(options.query as never);
    rows = items.map((item) => flatten(item as unknown as Record<string, unknown>, CONTACT_COLUMNS));
  } else if (kind === "invoices") {
    rows = (await holded.invoices.collectAll(options.query as never)).map((item) =>
      flatten(item as unknown as Record<string, unknown>, INVOICE_COLUMNS),
    );
  } else {
    rows = (await holded.products.collectAll(options.query as never)).map((item) =>
      flatten(item as unknown as Record<string, unknown>, PRODUCT_COLUMNS),
    );
  }
  if (options.limit !== undefined) rows = rows.slice(0, options.limit);
  const content = options.format === "csv" ? toCsv(rows) : JSON.stringify(rows, null, 2) + "\n";
  return { kind, format: options.format, count: rows.length, content };
}
