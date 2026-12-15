// Old moaonline.org addresses must never die. Every address in tests/legacy-urls.csv
// needs a rule in _redirects that lands on a page that really exists in the built site (_site).
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const SITE = process.env.SITE_DIR || "_site";
if (!existsSync(SITE)) { console.error(`No built site in ${SITE}. Run "npm run build" first.`); process.exit(1); }

const strip = p => (p.length > 1 ? p.replace(/\/+$/, "") : p);
const rules = readFileSync("_redirects", "utf8").split(/\r?\n/)
  .map(l => l.trim()).filter(l => l && !l.startsWith("#"))
  .map(l => { const [from, to, code = "301"] = l.split(/\s+/); return { from, to, code }; });
const legacy = readFileSync("tests/legacy-urls.csv", "utf8").replace(/^\uFEFF/, "").split(/\r?\n/)
  .slice(1).map(l => l.split(",")[0].trim()).filter(Boolean);

const problems = [];
const bySource = new Map();
for (const r of rules) {
  const key = strip(r.from);
  if (bySource.has(key)) problems.push(`Two rules for ${r.from}`);
  bySource.set(key, r);
  if (!/^30[12]!?$|^410!?$/.test(r.code)) problems.push(`${r.from}: status ${r.code} should be 301, 302 or 410`);
  if (r.to?.startsWith("/")) {
    const path = r.to.split(/[?#]/)[0];
    const file = path.endsWith("/") ? `${path.slice(1)}index.html` : path.slice(1);
    if (!existsSync(join(SITE, file))) problems.push(`${r.from} points to ${r.to}, but the built site has no ${file}`);
    if (bySource.has(strip(path)) || rules.some(x => strip(x.from) === strip(path))) problems.push(`${r.from} → ${r.to} is a chain: ${r.to} redirects again`);
  }
}
for (const url of legacy) if (!bySource.has(strip(url))) problems.push(`Old address ${url} has no redirect, so it would show "page not found"`);

if (problems.length) {
  console.error(`Redirect check FAILED (${problems.length}):\n  ` + problems.join("\n  "));
  process.exit(1);
}
console.log(`Redirect check passed: ${legacy.length} old addresses, ${rules.length} rules, every target exists.`);
