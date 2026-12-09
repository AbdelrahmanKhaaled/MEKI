/**
 * Google Analytics 4 (client-provided Measurement ID, read ONLY from NEXT_PUBLIC_GA4_MEASUREMENT_ID — never hardcoded).
 *
 * Architecture (audited Dec 2026): there is no GTM container and no earlier GA4 in this site. Google Ads (AW-…) already uses the
 * standard gtag.js command queue (lib/donation-tracking.ts initializeAds) and Meta/TikTok load from public/tracking.js. GA4 SHARES
 * that one window.dataLayer / window.gtag queue and the one gtag.js script: if the Ads script tag is already in the page it is not
 * added a second time, and `config` for the GA4 destination is issued exactly once. Missing/invalid ID → everything here is a no-op.
 *
 * Pure module (no React / path aliases) so it runs under `node --test`.
 *
 * Event rules: every event is addressed with send_to = the GA4 ID, so nothing leaks to the Ads destination. A click on an outbound
 * booking/donation/sponsorship link is a CLICK, never a purchase or donation: no purchase / generate_lead / conversion / value event
 * is ever sent from here (verified donations stay in donation-tracking.ts). Parameters are whitelisted — no free text, so no PII.
 */
const ID_PATTERN = /^G-[A-Z0-9]{6,12}$/;

/** The validated GA4 ID, or null (disabled) when absent or malformed. */
export function validGa4Id(raw: string | undefined | null): string | null {
  const v = typeof raw === "string" ? raw.trim() : "";
  return ID_PATTERN.test(v) ? v : null;
}

/** Inlined at build time by Next.js (NEXT_PUBLIC_*). */
export const GA4_ID = validGa4Id(process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID);

/** Approved Gala ticket prices (USD) — kept equal to content/gala.ts by tests/ga4.test.mjs. */
export const GALA_TICKETS = { standard: { price: 500, currency: "USD" }, junior: { price: 250, currency: "USD" } } as const;

/** Event names this site sends to GA4 (custom, deliberately not GA4 ecommerce/conversion names). */
export const GA4_EVENTS = ["gala_page_view", "gala_ticket_click", "view_ticket_options", "gala_donation_click", "programme_donation_click", "donate_click", "sponsorship_click"] as const;
export type Ga4Event = (typeof GA4_EVENTS)[number];

const PROGRAMME_SLUG = /^[a-z][a-z-]{1,40}$/;
const ENUMS: Record<string, readonly string[]> = {
  ticket_type: ["standard", "junior", "unspecified"],
  link_location: ["hero", "header", "attendance", "booking", "sticky", "floating", "dialog", "sponsorship"],
  sponsorship_action: ["sponsor_now", "packages_pdf"],
  locale: ["en", "ar"],
};

export type Ga4Params = Record<string, string | number>;

/** Keeps only whitelisted keys with safe values; ticket price/currency are derived from the approved tiers, never from the page. */
export function sanitizeParams(raw: Record<string, string | undefined>): Ga4Params {
  const out: Ga4Params = {};
  for (const [k, allowed] of Object.entries(ENUMS)) {
    const v = raw[k];
    if (typeof v === "string" && allowed.includes(v)) out[k] = v;
  }
  const slug = raw.programme_slug;
  if (typeof slug === "string" && PROGRAMME_SLUG.test(slug)) out.programme_slug = slug;
  const tier = out.ticket_type;
  if (tier === "standard" || tier === "junior") {
    out.ticket_price = GALA_TICKETS[tier].price;
    out.currency = GALA_TICKETS[tier].currency;
  }
  return out;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let configured = false;

/** Shares the existing gtag queue and loads gtag.js only if no Google tag script is already in the page. Idempotent. */
export function initializeGa4(id: string | null = GA4_ID): boolean {
  if (!id || typeof window === "undefined") return false;
  if (configured) return true;
  configured = true;
  window.dataLayer ??= [];
  window.gtag ??= function () {
    window.dataLayer!.push(arguments); // eslint-disable-line prefer-rest-params
  };
  window.gtag("js", new Date());
  // page_view is sent by hand per route change (App Router navigations do not reload the page), so the automatic one is off.
  window.gtag("config", id, { send_page_view: false });
  const present = typeof document.querySelector === "function" && document.querySelector('script[src*="googletagmanager.com/gtag/js"]');
  if (!present) {
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
    document.head.appendChild(script);
  }
  return true;
}

export const localeOf = (path: string): "en" | "ar" => (path.split("/")[1] === "ar" ? "ar" : "en");
export const isGalaPath = (path: string) => /^\/(en|ar)\/events\/gala-night\/?$/.test(path);

let lastPage: string | undefined;
/** One page_view (+ gala_page_view on the Gala landing page) per distinct path; repeated effects for the same path are ignored. */
export function trackPageView(path: string, id: string | null = GA4_ID): void {
  if (!id || !initializeGa4(id) || path === lastPage) return;
  lastPage = path;
  const locale = localeOf(path);
  window.gtag!("event", "page_view", { send_to: id, page_path: path, page_location: window.location.origin + path, page_title: document.title, locale });
  if (isGalaPath(path)) window.gtag!("event", "gala_page_view", { send_to: id, locale });
}

export function trackEvent(name: Ga4Event, params: Ga4Params, id: string | null = GA4_ID): void {
  if (!id || !(GA4_EVENTS as readonly string[]).includes(name) || !initializeGa4(id)) return;
  window.gtag!("event", name, { send_to: id, ...params });
}

/** Delegated click handler: reads data-ga-* attributes (set on the specific links) from the clicked element or its ancestor. */
export function trackClick(target: EventTarget | null, path: string, id: string | null = GA4_ID): void {
  const el = (target as Element | null)?.closest?.("[data-ga-event]") as HTMLElement | null;
  const name = el?.dataset.gaEvent as Ga4Event | undefined;
  if (!el || !name) return;
  const d = el.dataset;
  trackEvent(name, sanitizeParams({ ticket_type: d.gaTicket, link_location: d.gaLocation, sponsorship_action: d.gaAction, programme_slug: d.gaProgramme, locale: localeOf(path) }), id);
}
