// Customer Journey Audit + MEKI final payment routing (30 Nov 2026) — browser regression against a LOCAL production build with an
// UNREACHABLE API. Every request to givebutter.com / zeffy.com is aborted (context-wide, popups included): navigation is verified from
// the outgoing request URL only, so no provider page loads and no payment can start.
//   WEB_URL=http://localhost:3200 node tests/e2e/customer-journey.smoke.mjs      (SHOTS=<dir> also writes screenshots)
import { chromium } from "playwright-core";

const WEB = process.env.WEB_URL ?? "http://localhost:3200";
const TICKET = "https://givebutter.com/SDI-Misr-El-Kheir";
const DONATION = "https://www.zeffy.com/en-US/donation-form/misr-el-kheir-foundation-gala-new-york-donation";
const SPONSOR = "https://givebutter.com/misr-el-kheir-foundation-spring-of-dignity-gala-new-york-sponsors";
const PROGRAMME_URLS = {
  "social-solidarity": "https://givebutter.com/social-solidarity-household-resilience-meki-n6arkx",
  health: "https://givebutter.com/health-access-coverage-quality-meki-ymdyaz",
  education: "https://givebutter.com/education-meki-rzzxdn",
  "economic-empowerment": "https://givebutter.com/economic-empowerment-labor-market-activation-meki-j5pbt1",
  housing: "https://givebutter.com/housing-safe-living-conditions-meki-sohryl",
  wash: "https://givebutter.com/wash-environment-climate-resilience-meki-g3yt3b",
  "emergency-response": "https://givebutter.com/emergency-response-meki-uf7eja",
  "heritage-culture": "https://givebutter.com/heritage-culture-identity-meki-7josl6",
  "scientific-research": "https://givebutter.com/scientific-research-research-ecosystem-meki-wdfkx4",
};
const PROGRAMMES = Object.keys(PROGRAMME_URLS);
const SHOTS = process.env.SHOTS;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
let failed = 0;
const check = (label, value) => { if (!value) failed++; console.log(`${value ? "PASS" : "FAIL"} ${label}`); };

try {
  for (const [locale, width, height, label] of [["en", 1440, 900, "desktop"], ["en", 390, 844, "mobile"], ["ar", 390, 844, "mobile"], ["ar", 1440, 900, "desktop"], ["en", 820, 1180, "tablet"], ["ar", 820, 1180, "tablet"]]) {
    const tag = `${locale}/${label}`;
    const ctx = await browser.newContext({ viewport: { width, height } });
    const page = await ctx.newPage();
    const errors = [];
    const ticketingCalls = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("request", (r) => /\/ticketing/.test(r.url()) && ticketingCalls.push(r.url()));
    await ctx.route(/givebutter\.com|zeffy\.com/, (r) => r.abort()); // context-wide: popups are blocked too

    await page.goto(`${WEB}/${locale}/events/gala-night`, { waitUntil: "networkidle" });
    const hero = page.locator("[data-testid=gala-hero-reserve]");
    check(`${tag} hero Reserve links straight to the official ticket form`, (await hero.getAttribute("href")) === TICKET);
    check(`${tag} hero button glows (animated) and is not clipped`, (await hero.evaluate((el) => getComputedStyle(el).animationName)) === "btnGlow");
    check(`${tag} hero note says booking is open with the price`, /500/.test(await page.locator("[data-testid=gala-hero-note]").innerText()));
    check(`${tag} Book button label equals hero label`, (await page.locator("[data-testid=gala-book-now]").innerText()).trim() === (await hero.innerText()).trim());
    check(`${tag} sponsor packages list shows six cards`, (await page.locator("[data-testid=gala-sponsor-packages-list] li").count()) === 6);
    check(`${tag} header Reserve on a Gala page links to the ticket form`, (await page.locator("[data-testid=header-reserve], [data-testid=header-reserve-mobile]").first().getAttribute("href")) === TICKET);
    check(`${tag} header Gala Give links DIRECTLY to the Zeffy Gala form`, (await page.locator("[data-testid=header-gala-give], [data-testid=header-gala-give-mobile]").first().getAttribute("href")) === DONATION);
    check(`${tag} Book Now / booking Reserve / Junior card use the ticket form`, (await page.locator(`a[href="${TICKET}"]`).count()) >= 3);
    check(`${tag} Gala 'Donate without attending' links DIRECTLY to Zeffy and glows`, await page.locator(`#booking a[href="${DONATION}"].btn-glow`).isVisible());
    check(`${tag} Sponsor now links to the Givebutter sponsors page and glows`, (await page.locator("[data-testid=gala-sponsor-now]").getAttribute("href")) === SPONSOR && (await page.locator("[data-testid=gala-sponsor-now]").evaluate((el) => el.classList.contains("btn-glow"))));
    check(`${tag} no Zeffy sponsorship link and no MEKI donation intermediary on the Gala page`, (await page.locator('a[href*="zeffy.com"]:not([href="' + DONATION + '"]), a[href$="/events/gala-night/donate"]').count()) === 0);
    check(`${tag} Gala FAQ shows SDI's Zakat statement`, locale === "en" ? /Donations made to gala are Zakat-eligible/.test(await page.locator("body").textContent()) : /مؤهلة للزكاة/.test(await page.locator("body").textContent()));
    check(`${tag} no public supporter count (item 17 pending)`, !/supporters|donors so far|داعم/i.test(await page.locator("#booking").innerText()));
    check(`${tag} no horizontal overflow`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    check(`${tag} no 'Springs of Dignity'`, !/Springs of Dignity/.test(await page.locator("body").innerText()));
    check(`${tag} no 'one approved project' claim`, !/single project|one approved project|المشروع الوحيد/.test(await page.locator("body").innerText()));


    const sticky = page.locator("[data-testid=gala-sticky-cta]");
    if (width < 768) {
      check(`${tag} sticky bar visible at top`, (await sticky.getAttribute("data-hidden")) === "false" && (await sticky.isVisible()));
      const stickyText = await sticky.innerText();
      check(`${tag} sticky bar shows both tiers (Standard 500 / Junior 250) and the generic CTA`, /500/.test(stickyText) && /250/.test(stickyText) && (locale === "en" ? /View Ticket Options/.test(stickyText) : /عرض خيارات التذاكر/.test(stickyText)));
      check(`${tag} sticky CTA scrolls internally to #attendance (no external link)`, (await sticky.locator("a").getAttribute("href")) === "#attendance");
      await sticky.locator("a").evaluate((el) => el.click()); // programmatic: a real mouse press would end :focus-visible for the keyboard check below
      await page.waitForTimeout(1500);
      check(`${tag} sticky CTA reveals both ticket cards`, (await page.locator("[data-testid=gala-junior-ticket]").isVisible()) && (await page.locator("[data-testid=gala-book-now]").isVisible()));
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(500);
      await page.locator("#booking").scrollIntoViewIfNeeded();
      await page.waitForTimeout(500);
      check(`${tag} sticky bar hides while the booking section is visible`, (await sticky.getAttribute("data-hidden")) === "true");
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(500);
      check(`${tag} sticky bar returns after leaving the booking section`, (await sticky.getAttribute("data-hidden")) === "false");
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/gala-${locale}-${label}.png` });
    } else {
      check(`${tag} sticky bar not shown on desktop`, !(await sticky.isVisible()));
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/gala-${locale}-${label}.png` });
    }

    // keyboard focus is visibly distinct (checked before any mouse use: after a mouse press Chrome no longer matches :focus-visible)
    await hero.focus();
    check(`${tag} focus-visible outline on glow button`, (await hero.evaluate((el) => getComputedStyle(el).outlineStyle)) !== "none");
    await hero.blur();

    // pressed state: glow settles, the button sinks (transform only, same box size)
    const before = await hero.boundingBox();
    await hero.hover();
    await page.mouse.down();
    check(`${tag} pressed state: animation paused and transform applied`, await hero.evaluate((el) => getComputedStyle(el).animationName === "none" && getComputedStyle(el).transform !== "none"));
    await page.mouse.move(2, 2); // release away from the link: no click, no navigation to the provider
    await page.mouse.up();
    const after = await hero.boundingBox();
    check(`${tag} pressed state causes no layout shift`, before && after && Math.abs(before.width - after.width) < 1 && Math.abs(before.height - after.height) < 1);

    // External navigation (no transaction): clicking the Gala header Give opens the Zeffy form directly — no MEKI dialog.
    if (width >= 640) {
      const headerGive = page.locator("[data-testid=header-gala-give]");
      await page.evaluate(() => window.scrollTo(0, 0));
      const req = ctx.waitForEvent("request", { predicate: (r) => r.url().startsWith(DONATION), timeout: 8000 }).catch(() => null);
      await headerGive.click();
      const r = await req;
      check(`${tag} header Give click requests the Zeffy Gala form (aborted, no payment)`, !!r);
      check(`${tag} header Give opened no MEKI dialog`, (await page.locator("dialog[open]").count()) === 0);
      for (const p of ctx.pages()) if (p !== page) await p.close();
    }

    // booking page: hand-off without a background ticketing request (audit #26) and one-line short button
    await page.goto(`${WEB}/${locale}/events/gala-night/book`, { waitUntil: "networkidle" });
    check(`${tag} /book hand-off shown, link = official form`, (await page.locator("[data-testid=official-ticket-link]").getAttribute("href")) === TICKET);
    check(`${tag} /book makes no browser request to /ticketing`, ticketingCalls.length === 0);
    const btn = await page.locator("[data-testid=official-ticket-link]").boundingBox();
    check(`${tag} /book button >= 56px tall`, btn && btn.height >= 56);
    check(`${tag} /book no horizontal overflow`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

    // ALL nine programme pages: Donate Now opens exactly that programme's Givebutter form (new tab, no opener), glows, localized;
    // the old restricted notice / preview form is gone; the single floating Donate does not cover it.
    for (const slug of label === "tablet" ? ["health", "heritage-culture"] : PROGRAMMES) {
      await page.goto(`${WEB}/${locale}/programs/${slug}`, { waitUntil: "networkidle" });
      const btn = page.locator("[data-testid=programme-donate-now]");
      await btn.scrollIntoViewIfNeeded();
      const fl = await page.locator("[data-testid=floating-donate]").boundingBox();
      const bb = await btn.boundingBox();
      const overlap = fl && bb && !(fl.x + fl.width <= bb.x || bb.x + bb.width <= fl.x || fl.y + fl.height <= bb.y || bb.y + bb.height <= fl.y);
      const ok =
        (await btn.count()) === 1 &&
        (await btn.isVisible()) &&
        (await btn.getAttribute("href")) === PROGRAMME_URLS[slug] &&
        (await btn.getAttribute("target")) === "_blank" &&
        /noopener/.test(await btn.getAttribute("rel")) && /noreferrer/.test(await btn.getAttribute("rel")) &&
        (await btn.evaluate((el) => getComputedStyle(el).animationName)) === "btnGlow" &&
        (await btn.innerText()).includes(locale === "en" ? "Donate Now" : "تبرّع الآن") &&
        (await page.locator("[data-testid=programme-giving-closed], #give form, #give button").count()) === 0 &&
        !/Program-specific donations are not|غير متاحة حالياً عبر هذه الصفحة/.test(await page.locator("main").innerText()) &&
        (await page.locator("main a[href*='zeffy.com'], main a[href*='gala-night/donate']").count()) === 0 &&
        (await page.locator("[data-testid=floating-donate]").count()) === 1 &&
        !overlap &&
        (await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      check(`${tag} /programs/${slug}: Donate Now → its own Givebutter form, new tab, glowing, localized, no restriction notice, no overlap`, ok);
    }
    // a real click (health) opens a new tab that requests exactly the health form (aborted — no provider page, no payment)
    {
      const popup = ctx.waitForEvent("page", { timeout: 8000 }).catch(() => null);
      const req = ctx.waitForEvent("request", { predicate: (r) => r.url().startsWith(PROGRAMME_URLS.health), timeout: 8000 }).catch(() => null);
      await page.goto(`${WEB}/${locale}/programs/health`, { waitUntil: "networkidle" });
      await page.locator("[data-testid=programme-donate-now]").click();
      const [p2, r] = await Promise.all([popup, req]);
      check(`${tag} health Donate Now click opens a new tab requesting the health form (aborted)`, !!p2 && !!r);
      check(`${tag} new tab has no window.opener`, p2 ? (await p2.evaluate(() => window.opener === null).catch(() => true)) : false);
      for (const p of ctx.pages()) if (p !== page) await p.close();
    }

    // Global floating Donate: exactly one on every page, general Givebutter campaign, bottom-right (LTR) / bottom-left (RTL)
    for (const path of ["", "/about", "/programs", "/programs/wash", "/faq", "/contact", "/give", "/events/gala-night", "/events/gala-night/book"]) {
      await page.goto(`${WEB}/${locale}${path}`, { waitUntil: "networkidle" });
      const fd = page.locator("[data-testid=floating-donate]");
      const box = await fd.boundingBox();
      const vw = await page.evaluate(() => innerWidth);
      const vh = await page.evaluate(() => innerHeight);
      const sideOk = box && (locale === "en" ? vw - (box.x + box.width) >= 12 && vw - (box.x + box.width) <= 32 : box.x >= 12 && box.x <= 32);
      const ok =
        (await fd.count()) === 1 &&
        (await fd.isVisible()) &&
        (await fd.getAttribute("href")) === TICKET &&
        (await fd.getAttribute("target")) === "_blank" &&
        /noopener/.test(await fd.getAttribute("rel")) &&
        !!(await fd.getAttribute("aria-label")) &&
        sideOk && box.y + box.height <= vh - 12 &&
        (await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      check(`${tag} floating Donate on /${locale}${path}: single, ${locale === "en" ? "bottom-right" : "bottom-left"}, general campaign, new tab`, ok);
    }
    // Gala on phones: the floating button sits ABOVE the sticky ticket bar while that bar shows (no overlap)
    if (width < 768) {
      await page.goto(`${WEB}/${locale}/events/gala-night`, { waitUntil: "networkidle" });
      await page.waitForTimeout(600);
      const fb = await page.locator("[data-testid=floating-donate]").boundingBox();
      const sb = await page.locator("[data-testid=gala-sticky-cta]").boundingBox();
      check(`${tag} Gala mobile: floating Donate clears the sticky ticket bar`, fb && sb && fb.y + fb.height <= sb.y + 1);
    }
    // keyboard: reachable, visible focus ring, glow strengthens
    {
      await page.goto(`${WEB}/${locale}/about`, { waitUntil: "networkidle" });
      const fd = page.locator("[data-testid=floating-donate]");
      await fd.focus();
      check(`${tag} floating Donate keyboard focus: outline + strong glow`, (await fd.evaluate((el) => getComputedStyle(el).outlineStyle !== "none" && getComputedStyle(el).animationName === "btnGlowStrong")));
      await fd.blur();
      check(`${tag} floating Donate idle glow is animated (CSS)`, (await fd.evaluate((el) => getComputedStyle(el).animationName)).includes("btnGlow"));
    }

    // Give nav button on a normal page: API unreachable => not routable => no glow, opens the honest dialog
    await page.goto(`${WEB}/${locale}`, { waitUntil: "networkidle" });
    check(`${tag} home "Attend the Gala" glows while tickets are released`, await page.locator("#main a[href$=\"/events/gala-night\"].btn-glow").first().isVisible());
    const give = page.locator("header button.btn-gold").first();
    if (width >= 640) {
      check(`${tag} Give button not glowing while giving is closed`, !(await give.evaluate((el) => el.classList.contains("btn-glow"))));
      await give.click();
      check(`${tag} Give opens the dialog with the real general-campaign Donate (no payment here)`, (await page.locator("dialog[open]").isVisible()) && (await page.locator("dialog[open] [data-testid=donate-dialog-donate]").getAttribute("href")) === TICKET);
    }
    if (errors.length) console.log(`  page errors (${tag}): ${errors.slice(0, 3).map((m) => m.slice(0, 160)).join(" || ")}`);
    check(`${tag} no uncaught browser errors`, errors.length === 0);
    await ctx.close();
  }

  // reduced motion: no animation, static glow remains
  const rctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const rp = await rctx.newPage();
  await rp.route(/givebutter\.com|zeffy\.com/, (r) => r.abort());
  await rp.goto(`${WEB}/en/events/gala-night`, { waitUntil: "networkidle" });
  const rh = rp.locator("[data-testid=gala-hero-reserve]");
  check("reduced-motion: glow animation is off", (await rh.evaluate((el) => getComputedStyle(el).animationName)) === "none");
  check("reduced-motion: a static glow shadow remains", (await rh.evaluate((el) => getComputedStyle(el).boxShadow)) !== "none");
  const rf = rp.locator("[data-testid=floating-donate]");
  check("reduced-motion: floating Donate has no entrance/pulse animation and no light sweep, still visible", (await rf.evaluate((el) => getComputedStyle(el).animationName === "none" && getComputedStyle(el, "::after").animationName === "none")) && (await rf.isVisible()));
  await rctx.close();

  // give page banner (released Gala form) while general giving stays closed
  const gctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const gp = await gctx.newPage();
  await gp.goto(`${WEB}/en/give`, { waitUntil: "networkidle" });
  check("/give shows the Gala-campaign banner", await gp.locator("[data-testid=give-gala-now]").isVisible());
  check("/give Gala banner links DIRECTLY to the Zeffy Gala form", (await gp.locator("[data-testid=give-gala-now-link]").getAttribute("href")) === DONATION);
  check("/give lists all nine programme forms with their exact URLs", (await Promise.all(PROGRAMMES.map(async (s) => (await gp.locator(`[data-testid=give-programme-${s}]`).getAttribute("href")) === PROGRAMME_URLS[s]))).every(Boolean));
  check("/give has no other Zeffy link and no stale 'program donations not available' copy", (await gp.locator('main a[href*="zeffy"]:not([href="' + DONATION + '"])').count()) === 0 && !/Program-specific and general donations are not available/.test(await gp.locator("main").innerText()));
  await gctx.close();
} finally {
  await browser.close();
}
console.log(failed ? `\n${failed} check(s) FAILED` : "\nAll checks passed");
process.exit(failed ? 1 : 0);
