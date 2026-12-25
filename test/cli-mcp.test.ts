import { describe, expect, it } from "vitest";
import { cliHelp, parseCliArgs, runCli } from "../src/cli.js";
import { guardWrite, parseMcpArgs } from "../src/mcp.js";

describe("cli args", () => {
  it("parses export with space and equals forms", () => {
    expect(parseCliArgs(["export", "invoices", "--format", "json", "--limit", "5", "--out", "x.json"]))
      .toMatchObject({ command: "export", kind: "invoices", format: "json", limit: 5, out: "x.json" });
    expect(parseCliArgs(["export", "products", "--format=csv"]))
      .toMatchObject({ kind: "products", format: "csv" });
    expect(parseCliArgs(["export", "contacts"])).toMatchObject({ kind: "contacts", format: "csv" });
    expect(parseCliArgs(["export", "bogus"]).kind).toBeUndefined();
  });

  it("help and missing key exit codes", async () => {
    expect(await runCli(["--help"])).toBe(0);
    expect(await runCli(["export", "contacts"], {})).toBe(2);
    expect(await runCli(["nope"])).toBe(2);
    expect(cliHelp()).toContain("export <contacts|invoices|products>");
  });
});

describe("mcp write guard", () => {
  it("dry-runs by default, blocks without --allow-writes, allows only with both", () => {
    expect(guardWrite({ apiKey: "k" }, { name: "X" })?.content[0]?.text).toContain("Dry run");
    const blocked = guardWrite({ apiKey: "k", dryRun: false }, { name: "X" });
    expect(blocked?.isError).toBe(true);
    expect(guardWrite({ apiKey: "k", dryRun: false, allowWrites: true }, { name: "X" })).toBeNull();
  });

  it("parses mcp flags", () => {
    const opts = parseMcpArgs(["--allow-writes", "--no-dry-run", "--api-key=abc", "--base-url=https://example.test"]);
    expect(opts).toEqual({ apiKey: "abc", allowWrites: true, dryRun: false, baseUrl: "https://example.test" });
    expect(parseMcpArgs([])).toMatchObject({ allowWrites: false, dryRun: true });
  });
});
