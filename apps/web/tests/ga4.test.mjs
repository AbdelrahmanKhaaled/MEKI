// GA4 integration (client Measurement ID from NEXT_PUBLIC_GA4_MEASUREMENT_ID). Run: pnpm --filter @meki/web test
// The test ID below is a fake placeholder, never the client's real ID.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { galaEn } from "../src/content/gala.ts";

const web = join(import.meta.dirname, "..");
const read = (p) => readFileSync(join(web, p), "utf8");
const ID = "G-TEST123456";

function env({ existingGtagScript = false } = {}) {
  const scripts = [];
  globalThis.window = { location: { origin: "https://meki.test" } };
  globalThis.document = {
    title: "MEKI",
    createElement: () => ({}),
    head: { appendChild: (s) => scripts.push(s) },
    querySelector: () => (existingGtagScript ? {} : null),
  };
  return { scripts };
}
const load = async () => import("../src/lib/ga4.ts?" + Math.random()); // fresh module state per test
const calls = () => (window.dataLayer ?? []).map((a) => Array.from(a));
const events = () => calls().filter((a) => a[0] === "event");
const link = (data) => ({ closest: () => ({ dataset: data }) });

test("validGa4Id: only G-XXXXXXXX style IDs; absent / malformed / other products disable GA4", async () => {
  const { validGa4Id } = await load();
  assert.equal(validGa4Id(" G-ABCDEF1234 "), "G-ABCDEF1234");
  for (const bad of [undefined, null, "", "UA-12345-1", "GTM-ABCDEF", "AW-11325728548", "G-", "g-abcdef1234", "G-ABC", "G-ABCDEF1234 extra", "G-<script>"]) assert.equal(validGa4Id(bad), null, String(bad));
});

test("no ID → completely disabled: no dataLayer, no script, no events", async () => {
  const { scripts } = env();
  const m = await load();
  assert.equal(m.initializeGa4(null), false);
  m.trackPageView("/en", null);
  m.trackEvent("gala_ticket_click", {}, null);
  m.trackClick(link({ gaEvent: "gala_ticket_click" }), "/en/events/gala-night", null);
  assert.equal(window.dataLayer, undefined);
  assert.equal(scripts.length, 0);
});

test("initialises once: one gtag.js script, one config (send_page_view off), however often it is called", async () => {
  const { scripts } = env();
  const m = await load();
  m.initializeGa4(ID); m.initializeGa4(ID); m.trackPageView("/en", ID); m.trackPageView("/ar", ID);
  assert.equal(scripts.length, 1);
  assert.equal(scripts[0].src, "https://www.googletagmanager.com/gtag/js?id=" + ID);
  assert.deepEqual(calls().filter((a) => a[0] === "config"), [["config", ID, { send_page_view: false }]]);
});

test("shares the Google Ads gtag script: no second gtag.js tag when one is already in the page, and existing queue entries are kept", async () => {
  const { scripts } = env({ existingGtagScript: true });
  window.dataLayer = [["js", new Date()], ["config", "AW-11325728548"]];
  window.gtag = function () { window.dataLayer.push(arguments); };
  const m = await load();
  m.initializeGa4(ID);
  assert.equal(scripts.length, 0);
  assert.deepEqual(calls().filter((a) => a[0] === "config").map((a) => a[1]), ["AW-11325728548", ID]);
});

test("page_view: once per distinct path (no duplicates from repeated effects), addressed to GA4 only, locale included", async () => {
  env();
  const m = await load();
  m.trackPageView("/en", ID); m.trackPageView("/en", ID); m.trackPageView("/ar/programs/health", ID); m.trackPageView("/ar/programs/health", ID);
  const pv = events().filter((a) => a[1] === "page_view");
  assert.equal(pv.length, 2);
  assert.deepEqual(pv.map((a) => [a[2].send_to, a[2].page_path, a[2].locale]), [[ID, "/en", "en"], [ID, "/ar/programs/health", "ar"]]);
});

test("gala_page_view only on the Gala landing page, EN and AR (not on its booking/donate sub-pages)", async () => {
  env();
  const m = await load();
  for (const p of ["/en", "/en/events/gala-night", "/ar/events/gala-night", "/en/events/gala-night/book", "/ar/programs/education"]) m.trackPageView(p, ID);
  assert.deepEqual(events().filter((a) => a[1] === "gala_page_view").map((a) => a[2].locale), ["en", "ar"]);
});

test("ticket clicks: standard 500 / junior 250 USD, generic Reserve buttons carry no price; never a purchase / conversion / value", async () => {
  env();
  const m = await load();
  m.trackClick(link({ gaEvent: "gala_ticket_click", gaTicket: "standard", gaLocation: "attendance" }), "/en/events/gala-night", ID);
  m.trackClick(link({ gaEvent: "gala_ticket_click", gaTicket: "junior", gaLocation: "attendance" }), "/ar/events/gala-night", ID);
  m.trackClick(link({ gaEvent: "gala_ticket_click", gaTicket: "unspecified", gaLocation: "hero" }), "/en/events/gala-night", ID);
  const e = events();
  assert.deepEqual(e[0].slice(1), ["gala_ticket_click", { send_to: ID, ticket_type: "standard", link_location: "attendance", locale: "en", ticket_price: 500, currency: "USD" }]);
  assert.deepEqual(e[1].slice(1), ["gala_ticket_click", { send_to: ID, ticket_type: "junior", link_location: "attendance", locale: "ar", ticket_price: 250, currency: "USD" }]);
  assert.deepEqual(e[2].slice(1), ["gala_ticket_click", { send_to: ID, ticket_type: "unspecified", link_location: "hero", locale: "en" }]);
  for (const a of e) {
    assert.ok(!/purchase|conversion|generate_lead|begin_checkout|donat.*complete/i.test(a[1]) || /click/.test(a[1]));
    assert.equal("value" in a[2], false);
    assert.equal("transaction_id" in a[2], false);
  }
});

test("approved ticket prices used for GA4 equal the prices shown on the Gala page", async () => {
  const { GALA_TICKETS } = await load();
  assert.equal(galaEn.attendance.price.replace(/\D/g, ""), String(GALA_TICKETS.standard.price));
  assert.equal(galaEn.attendance.junior.price.replace(/\D/g, ""), String(GALA_TICKETS.junior.price));
});

test("view_ticket_options, gala donation, programme donation and sponsorship clicks send only whitelisted metadata", async () => {
  env();
  const m = await load();
  m.trackClick(link({ gaEvent: "view_ticket_options", gaLocation: "sticky" }), "/en/events/gala-night", ID);
  m.trackClick(link({ gaEvent: "gala_donation_click", gaLocation: "booking" }), "/ar/events/gala-night", ID);
  m.trackClick(link({ gaEvent: "programme_donation_click", gaProgramme: "wash" }), "/en/programs/wash", ID);
  m.trackClick(link({ gaEvent: "sponsorship_click", gaAction: "sponsor_now", gaLocation: "sponsorship" }), "/en/events/gala-night", ID);
  assert.deepEqual(events().map((a) => [a[1], a[2]]), [
    ["view_ticket_options", { send_to: ID, link_location: "sticky", locale: "en" }],
    ["gala_donation_click", { send_to: ID, link_location: "booking", locale: "ar" }],
    ["programme_donation_click", { send_to: ID, programme_slug: "wash", locale: "en" }],
    ["sponsorship_click", { send_to: ID, sponsorship_action: "sponsor_now", link_location: "sponsorship", locale: "en" }],
  ]);
});

test("no PII / free text: unknown keys and non-whitelisted values are dropped; unknown event names are ignored", async () => {
  env();
  const m = await load();
  assert.deepEqual(m.sanitizeParams({ ticket_type: "vip", link_location: "a@b.com", programme_slug: "Jane Doe", sponsorship_action: "x", locale: "fr", email: "a@b.com", name: "Jane" }), {});
  m.trackEvent("purchase", { value: 500 }, ID);
  m.trackEvent("generate_lead", {}, ID);
  m.trackClick(link({ gaEvent: "purchase", gaTicket: "standard" }), "/en", ID);
  m.trackClick({ closest: () => null }, "/en", ID);
  assert.equal(events().length, 0);
});

test("wiring: every tracked link carries its data-ga-* attributes; sponsor logos, URLs and prices are untouched", () => {
  const gala = read("src/components/gala/GalaSections.tsx");
  assert.match(gala, /testId="gala-book-now" ticket="standard" location="attendance"/);
  assert.match(gala, /data-testid="gala-junior-book-now" data-ga-event="gala_ticket_click" data-ga-ticket="junior"/);
  assert.match(gala, /<BookingPanel ga="gala_donation_click"/);
  assert.equal(gala.match(/data-ga-event="sponsorship_click"/g)?.length, 2);
  assert.match(read("src/components/gala/GalaSponsors.tsx"), /<SponsorTile key=\{p\.name\}/); // unclassified sponsor cards unchanged (the slide groups live in GalaSponsors.tsx)
  assert.match(read("src/components/gala/GalaStickyCta.tsx"), /data-ga-event="view_ticket_options"/);
  assert.match(read("src/components/programme/ProgrammeDonate.tsx"), /data-ga-event="programme_donation_click"\s+data-ga-programme=\{slug\}/);
  assert.match(read("src/components/FloatingDonate.tsx"), /data-ga-event="donate_click"/);
  assert.match(read("src/components/Header.tsx"), /data-testid="header-gala-give" data-ga-event="gala_donation_click"/);
  const px = read("src/components/PublicTracking.tsx");
  assert.match(px, /initializeAds\(\);\s+window\.mekiPagePixels\?\.\(path\);\s+trackPageView\(path\)/); // Ads + Meta + TikTok kept
  assert.match(px, /src="\/tracking\.js"/);
  assert.doesNotMatch(px, /trackConfirmedDonation|"conversion"/);
  assert.doesNotMatch(read("src/lib/ga4.ts"), /G-[A-Z0-9]{8,}/); // no hardcoded Measurement ID
  assert.match(read("src/lib/ga4.ts"), /process\.env\.NEXT_PUBLIC_GA4_MEASUREMENT_ID/);
  assert.match(read(".env.example"), /NEXT_PUBLIC_GA4_MEASUREMENT_ID/);
  assert.match(read("../../deploy/vps/web.env.example"), /NEXT_PUBLIC_GA4_MEASUREMENT_ID/);
});
