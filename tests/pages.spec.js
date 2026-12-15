// Every page of the built site (_site) gets the same checks, on a computer and on a phone.
// A new page is checked automatically as soon as the build makes its index.html.
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Every page lives in its own folder as index.html (/visit/, /collection/...). Find them all.
const SKIP = new Set(["node_modules", "tests", "test-results", "playwright-report", ".git", ".github"]);
const SITE = join(process.cwd(), process.env.SITE_DIR || "_site");
const findPages = (dir = "") => readdirSync(join(SITE, dir), { withFileTypes: true }).flatMap(e =>
  e.isDirectory() ? (SKIP.has(e.name) ? [] : findPages(join(dir, e.name)))
  : e.name.endsWith(".html") ? ["/" + join(dir, e.name).split("\\").join("/").replace(/(^|\/)index\.html$/, "$1")] : []);
const PAGES = findPages().sort();
const CHECK_EXTERNAL = process.env.CHECK_EXTERNAL === "1";

// Problems already in the draft design (see the file for each one). Only NEW problems fail.
const KNOWN = JSON.parse(readFileSync("tests/a11y-known-issues.json", "utf8")).issues;
// Asks the page itself whether the flagged element is one of the known ones.
const isKnown = (tab, rule, target) => tab.evaluate(([rule, sel, known]) => {
  const el = document.querySelector(sel);
  return !!el && known.some(k => k.rule === rule && el.matches(k.matches));
}, [rule, target.at(-1), KNOWN]);

for (const page of PAGES) {
  test.describe(page, () => {
    test("opens with no errors and shows the header, content and footer", async ({ page: tab, baseURL }) => {
      const problems = [];
      const origin = new URL(baseURL).origin;
      tab.on("pageerror", err => problems.push(`Script error: ${err.message}`));
      tab.on("console", msg => {
        if (msg.type() !== "error") return;
        const where = msg.location().url || "";
        // A missing photo hosted on moaonline.org is checked by the weekly live run, not here.
        if (where && !where.startsWith(origin)) return;
        problems.push(`Console error: ${msg.text()}`);
      });

      const res = await tab.goto(page, { waitUntil: "load" });
      expect(res?.status(), `${page} should load`).toBeLessThan(400);
      await expect(tab).toHaveTitle(/\S/);
      await expect(tab.locator("header.site")).toBeVisible();
      await expect(tab.locator("main#content")).toBeVisible();
      await expect(tab.locator("footer")).toBeVisible();
      await expect(tab.locator("h1").first()).toBeVisible();
      expect(problems, problems.join("\n")).toEqual([]);
    });

    test("has no serious accessibility problems (WCAG 2.1 AA)", async ({ page: tab }) => {
      await tab.goto(page, { waitUntil: "load" });
      const results = await new AxeBuilder({ page: tab })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      const serious = [];
      for (const v of results.violations.filter(v => v.impact === "serious" || v.impact === "critical")) {
        const nodes = [];
        for (const n of v.nodes) if (!(await isKnown(tab, v.id, n.target))) nodes.push(n);
        if (nodes.length) serious.push({ ...v, nodes });
      }
      const report = serious.map(v =>
        `NEW ${v.impact} problem: ${v.help} (${v.id})\n` +
        v.nodes.slice(0, 5).map(n => `   at ${n.target.join(" ")}: ${n.failureSummary?.split("\n")[1]?.trim() || ""}`).join("\n")
      ).join("\n");
      expect(serious, report).toEqual([]);
    });

    test("every link, image, stylesheet and script it uses works", async ({ page: tab, baseURL, request }, info) => {
      test.skip(info.project.name !== "desktop", "Links are the same on a phone; checked once on desktop.");
      await tab.goto(page, { waitUntil: "load" });
      const origin = new URL(baseURL).origin;
      const found = await tab.evaluate(() => {
        const out = [];
        document.querySelectorAll("a[href]").forEach(a => out.push({ kind: "link", raw: a.getAttribute("href"), url: a.href }));
        document.querySelectorAll("img[src]").forEach(i => out.push({ kind: "image", raw: i.getAttribute("src"), url: i.src }));
        document.querySelectorAll("link[rel=stylesheet][href]").forEach(l => out.push({ kind: "stylesheet", raw: l.getAttribute("href"), url: l.href }));
        document.querySelectorAll("script[src]").forEach(s => out.push({ kind: "script", raw: s.getAttribute("src"), url: s.src }));
        return out;
      });

      const broken = [];
      const seen = new Set();
      const toCheck = [];
      for (const item of found) {
        if (/^(mailto:|tel:|javascript:)/i.test(item.raw)) continue;
        const url = new URL(item.url);
        // A link to a spot on this same page: that spot must exist.
        if (item.raw.startsWith("#") && item.raw.length > 1) {
          const id = decodeURIComponent(item.raw.slice(1));
          if (!(await tab.locator(`[id="${id}"], [name="${id}"]`).count())) broken.push(`${item.kind} ${item.raw}: no spot with that name on the page`);
          continue;
        }
        url.hash = "";
        const key = url.toString();
        if (seen.has(key)) continue;
        seen.add(key);
        const internal = url.origin === origin;
        if (!internal && !CHECK_EXTERNAL) continue;
        toCheck.push({ item, key, internal });
      }

      // Pages like /videos/ link to 100+ outside films. Checking them one by one ran past the
      // 30-second test limit (the Dec 15 2026 weekly failure), so give the outside-link run more
      // time and check several links at once.
      if (CHECK_EXTERNAL) test.setTimeout(Math.max(60_000, toCheck.length * 3_000));
      const statusOf = async key => (await request.get(key, { timeout: 20_000, maxRedirects: 5 })).status();
      const checkOne = async ({ item, key, internal }) => {
        try {
          let status = await statusOf(key);
          // MOA's old WordPress site sometimes answers one request with a passing 5xx; ask once more.
          if (!internal && status >= 500) status = await statusOf(key);
          // Some outside sites refuse automated visitors; only a clear "not found" or server error counts.
          const bad = internal ? status >= 400 : [404, 410].includes(status) || status >= 500;
          if (bad) broken.push(`${item.kind} ${item.raw} → ${status}`);
        } catch (err) {
          if (internal) broken.push(`${item.kind} ${item.raw} → ${err.message.split("\n")[0]}`);
        }
      };
      for (let i = 0; i < toCheck.length; i += 8) await Promise.all(toCheck.slice(i, i + 8).map(checkOne));
      expect(broken, `Broken on ${page}:\n` + broken.join("\n")).toEqual([]);
    });
  });
}

test("homepage shows what's on, or the 'events on the way' note", async ({ page }) => {
  await page.goto("/", { waitUntil: "load" });
  const events = page.locator("#rail-on > *");
  const empty = page.locator("#on-view-empty");
  const showing = (await events.count()) > 0 || (await empty.isVisible());
  expect(showing, "The What's On section is blank: no events and no fallback note").toBe(true);
});
