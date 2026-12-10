// Generic post-payment Thank You page (/en/thank-you, /ar/thank-you). Run with: pnpm --filter @meki/web test
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test, { describe } from "node:test";
import { PAGE_PATH, NAV_ORDER } from "../src/content/pages.ts";
import { SITEMAP_PAGES } from "../src/lib/seo.ts";
import { getThankYou } from "../src/content/thank-you.ts";

const src = (p) => readFileSync(join(import.meta.dirname, "../src", p), "utf8");
// executable code only: comments and import lines removed
const code = (p) => src(p).replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/^import .*$/gm, "");
const page = src("app/[locale]/thank-you/page.tsx");
const pageCode = code("app/[locale]/thank-you/page.tsx");

describe("thank-you page", () => {
  test("one generic page: noindex, no referrer, not in the sitemap or any navigation", () => {
    assert.match(page, /robots: \{ index: false, follow: false \}/);
    assert.match(page, /referrer: "no-referrer"/);
    assert.ok(!Object.values(PAGE_PATH).some((p) => p.includes("thank-you")));
    assert.ok(!SITEMAP_PAGES.some((k) => k.includes("thank")));
    assert.ok(!NAV_ORDER.some((k) => k.includes("thank")));
    assert.ok(!src("components/sections/FinalFooter.tsx").includes("thank-you"));
  });
  test("no payment assumptions: static page, no query string, no API call, no conversion/purchase events", () => {
    for (const f of [pageCode, code("components/thank-you/ShareButton.tsx"), code("components/thank-you/ThankYouMenu.tsx")]) {
      assert.ok(!/searchParams|fetch\(|gtag|trackEvent|fbq|ttq|purchase|conversion/i.test(f), "no payment/conversion logic");
    }
  });
  test("English and Arabic carry the same keys; English is the client's original copy", () => {
    const en = getThankYou("en");
    const ar = getThankYou("ar");
    assert.deepEqual(Object.keys(ar), Object.keys(en));
    assert.equal(en.eyebrow, "Your gift has been received");
    assert.equal(en.titleEm, "making a difference");
    for (const k of Object.keys(ar)) assert.ok(typeof ar[k] === "string" ? ar[k].length > 0 : Object.values(ar[k]).every(Boolean), k);
    assert.match(ar.eyebrow, /[؀-ۿ]/);
  });
  test("share targets the MEKI home page, never this page", () => {
    const share = code("components/thank-you/ShareButton.tsx");
    assert.match(share, /\/\$\{locale\}`/);
    assert.ok(!share.includes("thank-you"));
  });
});
