// November 19 2026 MEKI update on the public Gala page (docs/55). Run: pnpm --filter @meki/web test
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { galaAr, galaEn } from "../src/content/gala.ts";

const src = (p) => readFileSync(join(import.meta.dirname, "../src", p), "utf8");

test("price: USD 500 everywhere on the Gala page (supersedes USD 750)", () => {
  assert.equal(galaEn.attendance.price, "USD 500");
  assert.match(galaAr.attendance.price, /^500 /);
  for (const g of [galaEn, galaAr]) assert.doesNotMatch(JSON.stringify(g), /750|٧٥٠/);
});

test("hours: 3:30 – 8:00 PM New York time in hero and agenda header (EN/AR) — the agenda graphic ends at 8:00 PM", () => {
  assert.equal(galaEn.hero.time, "Time: 3:30 – 8:00 PM (New York time)");
  assert.match(galaAr.hero.time, /3:30 – 8:00/);
  // MEKI client edits (22 Nov 2026, Gala item 20): "(America/New_York)" removed from the agenda header.
  assert.match(galaEn.timeline.hours, /3:30 – 8:00 PM, New York time$/);
  for (const g of [galaEn, galaAr]) assert.doesNotMatch(g.timeline.hours, /America\/New_York/);
  for (const g of [galaEn, galaAr]) assert.doesNotMatch(JSON.stringify(g), /8:15|8:30/);
});

test("agenda 'The Evening in a Glimpse': three acts, exact times, ends 8:00 PM; the unrendered timeline block mirrors gala-agenda.ts", () => {
  const acts = galaEn.timeline.acts;
  assert.deepEqual(acts.map((a) => [a.label, a.title, a.time]), [
    ["Act I", "The Spark", "3:30 – 5:10 PM"],
    ["Act II", "The Power of Giving", "5:10 – 6:20 PM"],
    ["Act III", "A Shared Celebration", "6:20 – 8:00 PM"],
  ]);
  assert.equal(acts.flatMap((a) => a.items).length, 13);
  assert.equal(acts.at(-1).items.at(-1).time, "7:40 PM");
  assert.deepEqual(galaAr.timeline.acts.map((a) => a.items.length), acts.map((a) => a.items.length));
});

test("names shown are the ones in the client's agenda graphic; Ahmed Amin stays unpublished", () => {
  for (const g of [galaEn, galaAr]) assert.doesNotMatch(JSON.stringify(g.timeline), /Ahmed Amin|أحمد أمين/);
  assert.match(JSON.stringify(galaEn.timeline), /Raya Abirached/);
  assert.match(galaEn.timeline.note, /Speakers to be confirmed/);
  // exactly the names printed on agenda.jpg appear; the superseded keynote names (Hassan El Khatib / Khateeb) are gone
  const all = JSON.stringify(galaEn.timeline);
  for (const n of ["Beshir Shousha", "Tamer El Miligy", "Hamza Namira", "Raya Abirached"]) assert.ok(all.includes(n), n);
  assert.doesNotMatch(all, /Khatib|Khateeb|خطيب/);
});

test("timeline renders acts as headed sections with <time> elements; disclosures only from the API", () => {
  const s = src("components/gala/GalaSections.tsx");
  assert.match(s, /t\.acts\.map\(\(act, a\) =>/);
  assert.match(s, /<time dir="ltr"/);
  assert.match(s, /\{h\.time\}/);
  assert.match(s, /\{disclosure && \(/);
  assert.match(src("app/[locale]/events/gala-night/page.tsx"), /disclosure=\{fr\?\.disclosures\?\.website \?\? null\}/);
  assert.match(src("app/[locale]/events/gala-night/book/page.tsx"), /disclosure=\{fr\?\.disclosures\?\.ticketPurchase \?\? null\}/);
  // no tax/fair-market-value wording is hard-coded in the site: it comes only from SDI-approved, published copy
  for (const f of ["content/gala.ts", "content/booking.ts", "components/gala/GalaSections.tsx", "components/booking/HostedBookingFlow.tsx"]) {
    assert.doesNotMatch(src(f), /fair market value|42-2797838|tax-deductible|deductible portion/i, f);
  }
});
