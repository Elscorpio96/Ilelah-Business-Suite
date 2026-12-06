// Supabase (pg_safeupdate) refuses UPDATE / DELETE statements that have no WHERE ("DELETE requires a WHERE clause").
// PGlite does not enforce that, so this test scans the SQL instead. Only the LATEST definition of a function matters.
import fs from "node:fs";
const dir = new URL("../migrations/", import.meta.url);
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
const defs = new Map(); const bare = [];
for (const f of files) {
  const t = fs.readFileSync(new URL(f, dir), "utf8");
  for (const m of t.matchAll(/create\s+(?:or\s+replace\s+)?function\s+([\w.]+)\s*\([\s\S]*?\n(?:end\s*\$\$|\$\$)\s*;/gi)) defs.set(m[1], { f, body: m[0] });
}
for (const [name, { f, body }] of defs) {
  for (const m of body.matchAll(/\b(delete\s+from\s+[\w."]+[^;]*|update\s+(?:only\s+)?[\w."]+\s+(?:as\s+\w+\s+)?set\b[^;]*)/gi)) {
    if (!/\bwhere\b/i.test(m[1])) bare.push(`${name} (${f}): ${m[1].slice(0, 60).replace(/\s+/g, " ")}`);
  }
}
if (bare.length) { console.log("FAIL bare DML:\n" + bare.join("\n")); process.exit(1); }
console.log(`passed: no DELETE/UPDATE without WHERE in ${defs.size} functions`);
