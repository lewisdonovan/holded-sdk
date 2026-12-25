#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { Holded } from "./index.js";

export interface McpOptions {
  apiKey: string;
  baseUrl?: string;
  /** Write tools are refused unless this is true. */
  allowWrites?: boolean;
  /** Dry-run (default true): write tools return a preview and never call the API. */
  dryRun?: boolean;
}

export interface ToolResult {
  [key: string]: unknown;
  content: Array<{ type: "text"; text: string }>;
  isError?: boolean;
}

function text(value: unknown): ToolResult {
  return { content: [{ type: "text", text: typeof value === "string" ? value : JSON.stringify(value, null, 2) }] };
}

export function guardWrite(options: McpOptions, preview: unknown): ToolResult | null {
  if (options.dryRun !== false) return text({ dry_run: true, message: "Dry run: no request was sent. Pass --no-dry-run and --allow-writes to write.", preview });
  if (options.allowWrites !== true) return { ...text({ error: "Write tools require --allow-writes." }), isError: true };
  return null;
}

const limitSchema = { limit: z.number().int().min(1).max(200).optional() };
const idSchema = { id: z.string() };

export function createMcpServer(options: McpOptions): McpServer {
  const holded = new Holded({ apiKey: options.apiKey, ...(options.baseUrl ? { baseUrl: options.baseUrl } : {}) });
  const server = new McpServer({ name: "holded-sdk", version: "0.1.0" });

  server.registerTool("list_contacts", { title: "List contacts", description: "List Holded contacts (clients, suppliers, leads).", inputSchema: limitSchema },
    async ({ limit }) => text(await holded.contacts.collectAll({ limit: limit ?? 50 } as never)));
  server.registerTool("get_contact", { title: "Get contact", description: "Get one Holded contact by id.", inputSchema: idSchema },
    async ({ id }) => text(await holded.contacts.get(id)));
  server.registerTool("list_invoices", { title: "List invoices", description: "List Holded sales invoices.", inputSchema: limitSchema },
    async ({ limit }) => text(await holded.invoices.collectAll({ limit: limit ?? 50 } as never)));
  server.registerTool("get_invoice", { title: "Get invoice", description: "Get one Holded invoice by id.", inputSchema: idSchema },
    async ({ id }) => text(await holded.invoices.get(id)));
  server.registerTool("list_products", { title: "List products", description: "List Holded products.", inputSchema: limitSchema },
    async ({ limit }) => text(await holded.products.collectAll({ limit: limit ?? 50 } as never)));
  server.registerTool("get_product", { title: "Get product", description: "Get one Holded product by id.", inputSchema: idSchema },
    async ({ id }) => text(await holded.products.get(id)));
  server.registerTool("list_payments", { title: "List payments", description: "List Holded payments and receipts.", inputSchema: limitSchema },
    async ({ limit }) => text(await holded.payments.list({ limit: limit ?? 50 })));
  server.registerTool("list_ledger_entries", { title: "List ledger entries", description: "List Holded daily ledger entries (asientos).", inputSchema: limitSchema },
    async ({ limit }) => text(await holded.ledgerEntries.list({ limit: limit ?? 50 })));
  server.registerTool("list_accounting_accounts", { title: "List accounting accounts", description: "List the Holded chart of accounts.", inputSchema: {} },
    async () => text(await holded.accountingAccounts.list()));
  server.registerTool("list_deals", { title: "List CRM deals", description: "List Holded CRM opportunities (deals).", inputSchema: limitSchema },
    async ({ limit }) => text(await holded.deals.list({ limit: limit ?? 50 })));
  server.registerTool("list_projects", { title: "List projects", description: "List Holded projects.", inputSchema: limitSchema },
    async ({ limit }) => text(await holded.projects.list({ limit: limit ?? 50 })));
  server.registerTool("list_employees", { title: "List employees", description: "List Holded team employees.", inputSchema: limitSchema },
    async ({ limit }) => text(await holded.employees.list({ limit: limit ?? 50 })));

  server.registerTool("create_invoice", {
    title: "Create invoice", description: "Create a Holded invoice. Dry-run by default; requires --allow-writes and --no-dry-run to actually write.",
    inputSchema: {
      contact_id: z.string().optional(), contact_name: z.string().optional(), description: z.string().optional(),
      date: z.string().optional(), due_date: z.string().optional(), currency: z.string().optional(),
      items: z.array(z.object({ name: z.string(), units: z.number().optional(), price: z.string().optional(), taxes: z.array(z.string()).optional() })).optional(),
    },
  }, async (input) => {
    const blocked = guardWrite(options, input);
    if (blocked) return blocked;
    return text(await holded.invoices.create(input as never));
  });

  server.registerTool("create_contact", {
    title: "Create contact", description: "Create a Holded contact. Dry-run by default; requires --allow-writes and --no-dry-run to actually write.",
    inputSchema: { name: z.string(), email: z.string().optional(), phone: z.string().optional(), type: z.array(z.string()).optional(), vat_number: z.string().optional() },
  }, async (input) => {
    const blocked = guardWrite(options, input);
    if (blocked) return blocked;
    return text(await holded.contacts.create(input as never));
  });

  return server;
}

export function parseMcpArgs(argv: string[]): McpOptions {
  let apiKey = process.env.HOLDED_API_KEY ?? "";
  let allowWrites = false;
  let dryRun = true;
  let baseUrl: string | undefined;
  for (const arg of argv) {
    if (arg === "--allow-writes") allowWrites = true;
    else if (arg === "--no-dry-run") dryRun = false;
    else if (arg.startsWith("--api-key=")) apiKey = arg.slice("--api-key=".length);
    else if (arg.startsWith("--base-url=")) baseUrl = arg.slice("--base-url=".length);
  }
  return { apiKey, allowWrites, dryRun, ...(baseUrl ? { baseUrl } : {}) };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const options = parseMcpArgs(process.argv.slice(2));
  if (!options.apiKey) {
    console.error("Missing API key: set HOLDED_API_KEY or pass --api-key=...");
    process.exit(2);
  }
  const server = createMcpServer(options);
  await server.connect(new StdioServerTransport());
}
