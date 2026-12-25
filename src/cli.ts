#!/usr/bin/env node
import { writeFile } from "node:fs/promises";
import { Holded } from "./index.js";
import { exportData, type ExportFormat, type ExportKind } from "./export.js";

export interface CliArgs {
  command: string;
  kind?: ExportKind;
  format: ExportFormat;
  out?: string;
  limit?: number;
  apiKey?: string;
  baseUrl?: string;
}

export function parseCliArgs(argv: string[]): CliArgs {
  const [command, sub] = argv;
  const args: CliArgs = { command: command ?? "", format: "csv" };
  if (command === "export" && (sub === "contacts" || sub === "invoices" || sub === "products")) args.kind = sub;
  for (let i = 2; i < argv.length; i += 1) {
    const arg: string | undefined = argv[i];
    if (!arg) continue;
    const value = arg.includes("=") ? arg.slice(arg.indexOf("=") + 1) : argv[i + 1];
    if (arg === "--format" || arg.startsWith("--format=")) args.format = (value as ExportFormat) ?? "csv";
    else if (arg === "--out" || arg.startsWith("--out=")) { if (value) args.out = value; }
    else if (arg === "--limit" || arg.startsWith("--limit=")) { if (value) args.limit = Number(value); }
    else if (arg === "--api-key" || arg.startsWith("--api-key=")) { if (value) args.apiKey = value; }
    else if (arg === "--base-url" || arg.startsWith("--base-url=")) { if (value) args.baseUrl = value; }
    if (!arg.includes("=") && ["--format", "--out", "--limit", "--api-key", "--base-url"].includes(arg)) i += 1;
  }
  return args;
}

export function cliHelp(): string {
  return [
    "holded — export Holded data to CSV/JSON",
    "",
    "Usage:",
    "  holded export <contacts|invoices|products> [--format csv|json] [--out file] [--limit N]",
    "  holded --help",
    "",
    "Environment: HOLDED_API_KEY (or --api-key).",
  ].join("\n");
}

export async function runCli(argv: string[], env: NodeJS.ProcessEnv = process.env): Promise<number> {
  const args = parseCliArgs(argv);
  if (args.command === "--help" || args.command === "-h" || args.command === "help") {
    console.log(cliHelp());
    return 0;
  }
  if (args.command !== "export" || !args.kind) {
    console.error(cliHelp());
    return 2;
  }
  if (args.format !== "csv" && args.format !== "json") {
    console.error(`Unknown format: ${args.format}`);
    return 2;
  }
  const apiKey = args.apiKey ?? env.HOLDED_API_KEY;
  if (!apiKey) {
    console.error("Missing API key: set HOLDED_API_KEY or pass --api-key");
    return 2;
  }
  const holded = new Holded({ apiKey, ...(args.baseUrl ? { baseUrl: args.baseUrl } : {}) });
  const result = await exportData(holded, args.kind, { format: args.format, ...(args.limit !== undefined ? { limit: args.limit } : {}) });
  if (args.out) {
    await writeFile(args.out, result.content, "utf8");
    console.log(`Wrote ${result.count} ${result.kind} to ${args.out}`);
  } else {
    process.stdout.write(result.content);
  }
  return 0;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runCli(process.argv.slice(2)).then(
    (code) => { process.exitCode = code; },
    (err: unknown) => { console.error(err instanceof Error ? err.message : String(err)); process.exitCode = 1; },
  );
}
