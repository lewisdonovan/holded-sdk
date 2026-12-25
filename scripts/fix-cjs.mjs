// tsc keeps NodeNext ".js" import extensions in CJS output; strip them for require().
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
const dir = new URL("../dist/cjs", import.meta.url).pathname;
async function walk(d) {
  for (const entry of await readdir(d, { withFileTypes: true })) {
    const p = join(d, entry.name);
    if (entry.isDirectory()) await walk(p);
    else if (p.endsWith(".js")) {
      const src = await readFile(p, "utf8");
      await writeFile(p, src.replace(/require\("([^"]+?)\.js"\)/g, 'require("$1")'));
    }
  }
}
await walk(dir);
await writeFile(join(dir, "package.json"), JSON.stringify({ type: "commonjs" }) + "\n");
