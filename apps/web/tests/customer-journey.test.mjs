// Customer Journey Audit (29 Nov 2026) — website-side fixes, glow CTA and donation-gate guard rails. Run: pnpm --filter @meki/web test
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { galaEn, galaAr, SPONSOR_PACKAGES } from "../src/content/gala.ts";
import { OFFICIAL_GALA_FORMS } from "../src/lib/official-forms.ts";

const root = join(import.meta.dirname, "../../..");
const read = (p) => readFileSync(join(root, p), "utf8");
const web = (p) => read(`apps/web/src/${p}`);

test("#6 sponsor name is spelled 'Spring of Dignity International' everywhere on the Gala page (EN + AR)", () => {
  assert.doesNotMatch(JSON.stringify([galaEn, galaAr]), /Springs of Dignity/);
  assert.match(galaEn.attendance.note, /Spring of Dignity International/);
});

test("#25 one booking-button name; #2 hero note switches to 'Booking is open' with the price only when a destination exists", () => {
  for (const g of [galaEn, galaAr]) {
    assert.equal(g.attendance.bookNow, g.hero.cta);
    assert.equal(g.booking.book.cta, g.hero.cta);
    assert.match(g.hero.ctaNoteOpen, /\{price\}/);
  }
  assert.doesNotMatch(galaEn.attendance.note, /Book Now/);
  const sections = web("components/gala/GalaSections.tsx");
  assert.match(sections, /book\?\.active \? h\.ctaNoteOpen/);
});

test("#5 booking section leads with date, time, venue and price (approved facts only)", () => {
  assert.equal(galaEn.booking.title, "Book your place at the gala");
  for (const part of ["Saturday, December 12, 2026", "3:30 PM", "583 Park Avenue", "USD 500 per guest"]) assert.ok(galaEn.booking.book.text.includes(part), part);
  assert.doesNotMatch(galaEn.booking.book.text, /Hamza|Namira|livestream|virtual/i); // performer/benefits not asserted here
});

test("#1/#8/#26 primary booking buttons use ONE destination: official Givebutter form when released; no 404 background request", () => {
  assert.equal(OFFICIAL_GALA_FORMS.ticket, "https://givebutter.com/SDI-Misr-El-Kheir"); // MEKI final routing, 30 Nov 2026
  const page = web("app/[locale]/events/gala-night/page.tsx");
  assert.match(page, /const book: BookLink = !bookingOpen && officialTicketUrl/);
  assert.match(page, /<GalaStickyCta /);
  const book = web("app/[locale]/events/gala-night/book/page.tsx");
  assert.match(book, /fetchPublicContent<PublicTicketing>/); // read on the server, silently
  assert.match(book, /officialUrl && !apiOpen/); // hand-off rendered without the browser's ticketing request
});

test("#8 sticky bar: mobile only, hides while #booking is visible, renders only for a real destination", () => {
  const c = web("components/gala/GalaStickyCta.tsx");
  assert.match(c, /md:hidden/);
  assert.match(c, /IntersectionObserver/);
  assert.match(c, /targetId = "booking"/);
  assert.match(web("app/[locale]/events/gala-night/page.tsx"), /\{book\.active && <GalaStickyCta/);
});

test("#11 Gala header action is 'Reserve Your Seat'; Give page links the Gala campaign only while its form is released", () => {
  const h = web("components/Header.tsx");
  assert.match(h, /getGala\(locale\)\.hero\.cta/);
  assert.match(web("app/[locale]/give/page.tsx"), /\{donationHandoffUrl\(\) && \(/);
});

test("#15 handoff button is short, >= 56px and keeps the price on one line", () => {
  const f = web("components/booking/OfficialFormHandoff.tsx");
  assert.match(f, /min-h-14/);
  assert.match(f, /shortCta/);
});

test("#21 sponsor cards come only from the approved PDF: six levels, price and seats", () => {
  assert.deepEqual(SPONSOR_PACKAGES.map((p) => [p.name, p.price, p.seats]), [
    ["Luminary", "USD 100,000", 30],
    ["Beacon", "USD 70,000", 20],
    ["Nova", "USD 40,000", 10],
    ["Aurora", "USD 20,000", 10],
    ["Star", "USD 10,000", 5],
    ["Spark", "USD 3,000", 2],
  ]);
});

test("glow: one central .btn-glow, brand colours, reduced-motion safe, never on disabled controls", () => {
  const css = web("app/globals.css");
  assert.match(css, /\.btn\.btn-glow \{/);
  assert.match(css, /--glow-rgb: 214 161 70/); // harvest-gold
  assert.match(css, /\.btn\.btn-green\.btn-glow \{ --glow-rgb: 0 107 85; --glow-rgb-2: 38 150 122;/); // tints of the button gradient (1 Dec 2026)
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{\s*\.btn\.btn-glow, \.btn\.btn-glow:hover, \.btn\.btn-glow:focus-visible,\s*\.btn\.btn-glow\.floating-donate, \.btn\.btn-glow\.floating-donate:hover, \.btn\.btn-glow\.floating-donate:focus-visible \{ animation: none; \}\s*\.btn\.btn-glow::after \{ animation: none; \}/);
  assert.match(css, /\.btn\.btn-glow:focus-visible \{ outline: 3px solid/);
  assert.match(css, /\.btn\.btn-glow:disabled/);
  // glow is only attached where a real destination exists
  const donate = web("components/DonateProvider.tsx");
  assert.match(donate, /const active = !!config\?\.paymentsEnabled \|\| isRoutable\(giving, slug\)/);
  assert.match(web("components/gala/GalaSections.tsx"), /book\.active \? " btn-glow" : ""/);
  assert.match(web("components/gala/GalaSections.tsx"), /glow: !!give\.active/);
});

test("API SDI-agreement gate for MEKI's own intent flow is untouched; programme pages use only the approved per-programme form", () => {
  const rules = read("apps/api/src/modules/giving/giving.rules.ts");
  assert.match(rules, /if \(!f\.programmeAuthorized\) return closed\('NOT_AUTHORIZED_BY_SDI'\)/);
  assert.match(rules, /if \(!f\.generalAuthorized\) return closed\('NOT_AUTHORIZED_BY_SDI'\)/);
  const programme = web("components/programme/ProgrammeDonate.tsx");
  assert.match(programme, /const url = programmeDonationUrl\(slug\);\s*if \(!url\) return null;/); // no disabled / preview payment state
  assert.doesNotMatch(programme, /ProgrammeGivingClosed|PREVIEW_AMOUNTS|type="submit"|<button|disabled|useDonationContext|fetch\(|window\.location/);
});

// ── Final release (30 Nov 2026): SDI clarifications readiness, pressed state, full glow coverage ──
import { PAYMENT_PURPOSES, PROGRAMME_DESIGNATIONS, SDI_OBSERVED_OPTIONS, verifiedZeffyFund } from "../src/lib/payment-destinations.ts";
import { galaBookingGlow } from "../src/lib/official-forms.ts";

test("SDI readiness: nine programmes mapped (one Givebutter form each), no Appeal Code / Zeffy fund assigned without written confirmation", () => {
  const en = web("content/en.ts");
  const slugs = [...en.matchAll(/\{ n: "0\d", slug: "([a-z-]+)"/g)].map((m) => m[1]);
  assert.deepEqual(PROGRAMME_DESIGNATIONS.map((p) => p.slug), slugs);
  assert.equal(PROGRAMME_DESIGNATIONS.length, 9);
  for (const p of PROGRAMME_DESIGNATIONS) {
    assert.equal(p.designationVerified, false, p.slug);
    assert.equal(p.givebutterAppealCode, null, p.slug);
    assert.equal(p.zeffyFundAnswer, null, p.slug);
    assert.equal(verifiedZeffyFund(p.slug), null, p.slug);
  }
  // observed SDI options are kept verbatim and separately (Appeal Codes ≠ Zeffy fund answers)
  assert.deepEqual(SDI_OBSERVED_OPTIONS.givebutterAppeals.map((a) => a.code), ["EDU", "WAS", "HLT", "ECO", "GAZ", "HOUS"]);
  assert.equal(SDI_OBSERVED_OPTIONS.zeffyListComplete, false);
});

test("SDI readiness: purposes follow SDI's recommendation without switching anything MEKI has not confirmed", () => {
  const by = Object.fromEntries(PAYMENT_PURPOSES.map((p) => [p.purpose, p]));
  assert.equal(by.galaTicket.current, "givebutter");
  assert.equal(by.galaSponsorship.current, "givebutter"); // unchanged until MEKI confirms Zeffy and SDI re-shares the URL
  assert.equal(by.galaSponsorship.sdiRecommended, "zeffy");
  assert.equal(by.generalDonation.current, "givebutter"); // floating Donate → MEKI-approved general Givebutter campaign; API intent flow still gated
  assert.equal(by.programmeDonation.current, "givebutter");
  assert.match(OFFICIAL_GALA_FORMS.sponsor, /^https:\/\/givebutter\.com\//);
  // no invented provider URL anywhere in the readiness map
  assert.doesNotMatch(web("lib/payment-destinations.ts"), /https?:\/\//);
});

test("glow: pressed state settles without layout shift; reduced motion keeps it static", () => {
  const css = web("app/globals.css");
  assert.match(css, /\.btn\.btn-glow:active \{\s*animation: none;\s*--glow: 0\.3;\s*transform: translateY\(1px\) scale\(0\.985\);/);
  assert.match(css, /prefers-reduced-motion[\s\S]*\.btn\.btn-glow:active \{ --glow: 0\.3; \}/);
});

test("glow coverage: every active payment hand-off glows; links into the Gala glow only while tickets are released", () => {
  for (const f of ["components/booking/HostedBookingFlow.tsx", "components/booking/BookingStatus.tsx", "components/giving/GivingForm.tsx", "components/booking/BookingFlow.tsx"]) {
    assert.match(web(f), /btn btn-gold btn-glow/, f);
  }
  assert.match(web("components/QuickDonate.tsx"), /config\?\.paymentsEnabled \|\| isRoutable\(giving\) \? " btn-glow"/);
  assert.match(web("components/sections/Hero.tsx"), /galaBookingGlow\(h\.ctaPrimaryHref\)/);
  assert.match(web("components/sections/GalaBanner.tsx"), /galaBookingGlow\(g\.href\)/);
  // MEKI approved the Gala ticket destination (30 Nov 2026): links into the Gala glow; other pages never do
  assert.equal(galaBookingGlow("/en/events/gala-night"), true);
  assert.equal(galaBookingGlow("/en/programs/health"), false);
});

// ── MEKI final payment routing (30 Nov 2026) ──
import { donationHandoffUrl, ticketHandoffUrl, sponsorFormUrl } from "../src/lib/official-forms.ts";
import { getPages } from "../src/content/pages.ts";

test("final routing: three Gala destinations, defined once, always linkable (MEKI decision supersedes the retired release switches)", () => {
  assert.deepEqual({ ...OFFICIAL_GALA_FORMS }, {
    ticket: "https://givebutter.com/SDI-Misr-El-Kheir",
    sponsor: "https://givebutter.com/misr-el-kheir-foundation-spring-of-dignity-gala-new-york-sponsors",
    donation: "https://www.zeffy.com/en-US/donation-form/misr-el-kheir-foundation-gala-new-york-donation",
  });
  assert.equal(ticketHandoffUrl(), OFFICIAL_GALA_FORMS.ticket);
  assert.equal(donationHandoffUrl(), OFFICIAL_GALA_FORMS.donation);
  assert.equal(sponsorFormUrl(), OFFICIAL_GALA_FORMS.sponsor);
  // the URLs live only in lib/official-forms.ts (no duplicates in components/content)
  for (const f of ["components/Header.tsx", "components/gala/GalaSections.tsx", "app/[locale]/events/gala-night/page.tsx", "app/[locale]/give/page.tsx", "content/gala-assets.ts", "components/programme/ProgrammeDonate.tsx"]) {
    assert.doesNotMatch(web(f), /givebutter\.com\/|zeffy\.com\//, f);
  }
  // sponsorship: the CMS can no longer redirect "Sponsor now" away from the approved Givebutter page (never Zeffy)
  assert.match(web("content/gala-assets.ts"), /const sponsorHref = OFFICIAL_GALA_FORMS\.sponsor;/);
});

test("final routing: Gala header Give goes DIRECTLY to the Zeffy Gala form (no popup), only on Gala pages; general pages keep GiveButton", () => {
  const h = web("components/Header.tsx");
  assert.match(h, /const galaGive = galaActive \? donationHandoffUrl\(\) : null;/);
  assert.match(h, /<a href=\{galaGive\} \{\.\.\.ext\} className="btn btn-green btn-glow hidden min-h-11 sm:inline-flex" data-testid="header-gala-give"(?: data-ga-[a-z]+="[a-z_]+")*>/); // analytics attributes (lib/ga4.ts) may follow
  assert.match(h, /data-testid="header-gala-give-mobile"/);
  assert.match(h, /<GiveButton className="btn btn-gold hidden min-h-11 sm:inline-flex">/); // non-Gala pages unchanged
  assert.match(web("app/[locale]/events/gala-night/page.tsx"), /href: galaDonationUrl \?\? intentHref, internal: !galaDonationUrl/);
});

test("programme pages: restricted-donation notice removed; localized Donate Now; no 'Gala only / one project' or 'not available' claims remain", () => {
  for (const l of ["en", "ar"]) {
    const d = getPages(l).programDetail.donate;
    assert.ok(!("scopeText" in d) && !("giveLink" in d) && !("hostedCta" in d), l);
  }
  assert.equal(getPages("en").programDetail.donate.cta, "Donate Now");
  assert.equal(getPages("ar").programDetail.donate.cta, "تبرّع الآن");
  const all = web("content/pages.ts") + web("content/gala.ts") + web("app/[locale]/give/page.tsx");
  assert.doesNotMatch(all, /one approved project|single project|only through the MEKI Gala|مشروعاً واحداً|المشروع الوحيد|Program-specific donations are not|Program-specific and general donations are not/);
});

// ── Final program donation links + global floating Donate (30 Nov 2026, later brief) ──
import { OFFICIAL_PROGRAMME_FORMS, programmeDonationUrl, globalDonateUrl, GLOBAL_DONATE_FORM, isOfficialFormUrl } from "../src/lib/official-forms.ts";

test("programme forms: exact approved URL per programme SLUG (all nine, no swaps, no unknown slug)", () => {
  assert.deepEqual({ ...OFFICIAL_PROGRAMME_FORMS }, {
    "social-solidarity": "https://givebutter.com/social-solidarity-household-resilience-meki-n6arkx",
    health: "https://givebutter.com/health-access-coverage-quality-meki-ymdyaz",
    education: "https://givebutter.com/education-meki-rzzxdn",
    "economic-empowerment": "https://givebutter.com/economic-empowerment-labor-market-activation-meki-j5pbt1",
    housing: "https://givebutter.com/housing-safe-living-conditions-meki-sohryl",
    wash: "https://givebutter.com/wash-environment-climate-resilience-meki-g3yt3b",
    "emergency-response": "https://givebutter.com/emergency-response-meki-uf7eja",
    "heritage-culture": "https://givebutter.com/heritage-culture-identity-meki-7josl6",
    "scientific-research": "https://givebutter.com/scientific-research-research-ecosystem-meki-wdfkx4",
  });
  // every route slug (content/en.ts) has exactly its own form; all URLs distinct and host-valid
  const slugs = [...web("content/en.ts").matchAll(/\{ n: "0\d", slug: "([a-z-]+)"/g)].map((m) => m[1]);
  assert.deepEqual(Object.keys(OFFICIAL_PROGRAMME_FORMS).sort(), [...slugs].sort());
  for (const s of slugs) assert.equal(programmeDonationUrl(s), OFFICIAL_PROGRAMME_FORMS[s], s);
  assert.equal(new Set(Object.values(OFFICIAL_PROGRAMME_FORMS)).size, 9);
  assert.ok(Object.values(OFFICIAL_PROGRAMME_FORMS).every(isOfficialFormUrl));
  for (const bad of ["", "unknown", "toString", "__proto__", "constructor", "Health"]) assert.equal(programmeDonationUrl(bad), null, bad);
});

test("programme Donate Now: new tab, no opener/referrer, glowing, localized, URL never hard-coded outside official-forms", () => {
  const d = web("components/programme/ProgrammeDonate.tsx");
  assert.match(d, /target="_blank"\s*rel="noopener noreferrer external"\s*referrerPolicy="no-referrer"\s*className="btn btn-gold btn-glow/);
  assert.match(d, /\{p\.donate\.cta\}/);
  assert.match(web("app/[locale]/programs/[slug]/page.tsx"), /<ProgrammeDonate p=\{p\} slug=\{item\.slug\} name=\{item\.name\} \/>/);
  for (const f of ["components/programme/ProgrammeDonate.tsx", "components/FloatingDonate.tsx", "components/DonateProvider.tsx", "app/[locale]/give/page.tsx", "app/[locale]/layout.tsx", "content/pages.ts", "content/en.ts", "content/ar.ts"]) {
    assert.doesNotMatch(web(f), /givebutter\.com\/|zeffy\.com\//, f);
  }
});

test("global floating Donate: one instance in the locale layout, general Givebutter campaign (not the Gala Zeffy form), RTL/LTR + safe-area + reduced motion", () => {
  assert.equal(GLOBAL_DONATE_FORM, "https://givebutter.com/SDI-Misr-El-Kheir");
  assert.equal(globalDonateUrl(), GLOBAL_DONATE_FORM);
  assert.notEqual(globalDonateUrl(), OFFICIAL_GALA_FORMS.donation);
  const layout = web("app/[locale]/layout.tsx");
  assert.equal(layout.match(/<FloatingDonate /g)?.length, 1);
  assert.doesNotMatch(web("components/pages/PageShell.tsx") + web("components/Header.tsx"), /FloatingDonate/);
  const f = web("components/FloatingDonate.tsx");
  assert.match(f, /target="_blank"\s*rel="noopener noreferrer external"\s*referrerPolicy="no-referrer"/);
  assert.match(f, /className="floating-donate btn btn-gold btn-glow"/);
  assert.match(f, /aria-label=/);
  const css = web("app/globals.css");
  assert.match(css, /inset-inline-end: calc\(1rem \+ env\(safe-area-inset-right\)\)/);
  assert.match(css, /:root\[dir="rtl"\] \.btn\.btn-glow\.floating-donate \{ inset-inline-end: calc\(1rem \+ env\(safe-area-inset-left\)\); \}/);
  assert.match(css, /bottom: calc\(1rem \+ env\(safe-area-inset-bottom\)\)/);
  assert.match(css, /body:has\(\[data-testid="gala-sticky-cta"\]\[data-hidden="false"\]\) \.btn\.btn-glow\.floating-donate/);
  assert.match(css, /@keyframes floatIn/);
  for (const l of ["en", "ar"]) assert.ok(getPages(l).floatingDonate.label.trim() && getPages(l).floatingDonate.aria.includes(getPages(l).floatingDonate.label), l);
});

test("premium glow: brand gradients + light sweep only on .btn-glow, CSS-only (no JS animation loop)", () => {
  const css = web("app/globals.css");
  assert.match(css, /\.btn\.btn-gold\.btn-glow \{ background-image: linear-gradient\(115deg, var\(--color-harvest-gold-dark\)/);
  assert.match(css, /\.btn\.btn-green\.btn-glow \{ background-image: linear-gradient\(115deg, var\(--color-deep-green-2\)/);
  assert.match(css, /\.btn\.btn-glow::after \{ animation: btnSheen/);
  assert.match(css, /@keyframes btnSheen/);
  for (const f of ["components/FloatingDonate.tsx", "components/programme/ProgrammeDonate.tsx"]) assert.doesNotMatch(web(f), /requestAnimationFrame|setInterval|"use client"/, f);
});

test("Give dialog: real destination (chosen programme's form, else the general campaign); no longer claims giving is closed", () => {
  const p = web("components/DonateProvider.tsx");
  assert.match(p, /const url = \(sel\?\.programmeSlug && programmeDonationUrl\(sel\.programmeSlug\)\) \|\| globalDonateUrl\(\);/);
  assert.match(p, /data-testid="donate-dialog-donate"/);
  assert.doesNotMatch(web("content/en.ts"), /Online donations are not open yet|Online giving is not open yet/);
  assert.doesNotMatch(web("content/ar.ts"), /التبرعات الإلكترونية غير متاحة بعد|التبرع الإلكتروني غير متاح بعد/);
});

test("/give lists all nine programme forms (outbound only) and keeps the Gala Zeffy banner", () => {
  const g = web("app/[locale]/give/page.tsx");
  assert.match(g, /const url = programmeDonationUrl\(item\.slug\);/);
  assert.match(g, /data-testid=\{`give-programme-\$\{item\.slug\}`\}/);
  assert.match(g, /href=\{donationHandoffUrl\(\)!\}/);
});

test("Zakat: SDI's Gala statement verbatim in the Gala FAQ only; no invented policy URL; not extended to programmes", () => {
  const z = galaEn.faq.items.find((i) => i.q === "Zakat");
  assert.equal(z?.a, "Donations made to gala are Zakat-eligible, subject to the criteria and guidelines outlined in our Zakat Policy.");
  assert.ok(galaAr.faq.items.find((i) => i.q === "الزكاة"));
  assert.doesNotMatch(web("content/gala.ts"), /zakat[^"\n]*https?:\/\//i);
  assert.doesNotMatch(web("content/pages.ts"), /Zakat-eligible/);
});
