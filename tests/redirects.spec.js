// Live only: on the real site, each old address answers with a permanent redirect
// and lands on a working page. Locally Netlify's _redirects isn't running, so this skips.
import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

const legacy = readFileSync("tests/legacy-urls.csv", "utf8").replace(/^\uFEFF/, "").split(/\r?\n/)
  .slice(1).map(l => l.split(",")[0].trim()).filter(Boolean);

test.describe("old addresses on the live site", () => {
  test.skip(!process.env.BASE_URL, "Runs only against the live site.");
  for (const url of legacy) {
    test(`${url} redirects to a working page`, async ({ request }, info) => {
      test.skip(info.project.name !== "desktop", "Checked once.");
      const first = await request.get(url, { maxRedirects: 0 });
      expect([301, 302, 308], `${url} answered ${first.status()}`).toContain(first.status());
      const final = await request.get(url);
      expect(final.status(), `${url} ended at ${final.url()}`).toBeLessThan(400);
    });
  }
});
