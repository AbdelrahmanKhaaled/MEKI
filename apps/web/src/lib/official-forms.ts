/**
 * The OFFICIAL hosted Gala forms owned by SDI (MEKI's fiscal sponsor), exactly as supplied by the client.
 * Pure module (no React / no path aliases) so it runs under `node --test`.
 *
 * FINAL MEKI ROUTING DECISION (30 Nov 2026) — the ONLY place these three Gala payment destinations are defined:
 *   ticket   → Givebutter (every Gala "Reserve Your Seat" / "Book Now"; the checkout's optional programme-designated add-on gift is SDI's)
 *   donation → Zeffy SDI Gala donation form (every Gala "Give" / "Donate"; direct, no MEKI popup or intermediary page)
 *   sponsor  → Givebutter sponsors campaign (every "Sponsor now"; MEKI chose Givebutter, NOT Zeffy, for sponsorship)
 * SDI confirmed all three forms are active, so the former build-time release switches (NEXT_PUBLIC_GALA_TICKET_FORM_HANDOFF /
 * NEXT_PUBLIC_GALA_DONATION_FORM_HANDOFF) are retired: they are no longer read. Linking never marks anything as paid — payment,
 * tickets and receipts come from SDI's provider; conversions are tracked only from verified references (lib/donation-tracking.ts).
 * Programme forms and the global Donate destination (approved later the same day) are defined below, also only here.
 * The MEKI intent flow for general giving (/give form) stays behind the API's SDI-agreement gate.
 */
export const OFFICIAL_GALA_FORMS = {
  ticket: "https://givebutter.com/SDI-Misr-El-Kheir",
  sponsor: "https://givebutter.com/misr-el-kheir-foundation-spring-of-dignity-gala-new-york-sponsors",
  donation: "https://www.zeffy.com/en-US/donation-form/misr-el-kheir-foundation-gala-new-york-donation",
} as const;

export type OfficialFormKind = keyof typeof OFFICIAL_GALA_FORMS;

export const OFFICIAL_FORM_HOSTS = ["givebutter.com", "www.givebutter.com", "www.zeffy.com"] as const;

/** True only for an https URL on an approved official form host with no credentials, query, fragment or port (defence against a bad edit). */
export function isOfficialFormUrl(raw: string): boolean {
  try {
    const u = new URL(raw);
    return (
      u.protocol === "https:" &&
      (OFFICIAL_FORM_HOSTS as readonly string[]).includes(u.hostname) &&
      !u.username &&
      !u.password &&
      !u.search &&
      !u.hash &&
      u.port === ""
    );
  } catch {
    return false;
  }
}

/** Backwards-compatible alias kept for existing callers/tests. */
export const isOfficialZeffyUrl = isOfficialFormUrl;

/** The official form URL when the given switch is exactly "true" and the URL passes the host check; otherwise null (no link is rendered). */
export function officialFormUrl(kind: OfficialFormKind, releaseSwitch: string | undefined): string | null {
  if (releaseSwitch !== "true") return null;
  const url = OFFICIAL_GALA_FORMS[kind];
  return isOfficialFormUrl(url) ? url : null;
}

/** MEKI approved the Gala ticket and donation destinations on 30 Nov 2026 (see header). Still host-checked: a bad edit renders no link. */
const MEKI_APPROVED = "true";
export const ticketHandoffUrl = () => officialFormUrl("ticket", MEKI_APPROVED);
export const donationHandoffUrl = () => officialFormUrl("donation", MEKI_APPROVED);
/** A link INTO the Gala page (e.g. home hero "Attend the Gala") glows only while the official ticket form is linkable. */
export const galaBookingGlow = (href: string | undefined) => !!href && /\/events\/gala-night(\/|#|$)/.test(href) && ticketHandoffUrl() !== null;
export const sponsorFormUrl = () => (isOfficialFormUrl(OFFICIAL_GALA_FORMS.sponsor) ? OFFICIAL_GALA_FORMS.sponsor : null);

/**
 * MEKI-APPROVED PROGRAMME DONATION FORMS (client brief "Final Program Donation Links", 30 Nov 2026) — the ONLY place these nine URLs
 * are defined. Keyed by the programme SLUG used by the routes (/[locale]/programs/[slug], content/en.ts programmes.items), never by
 * display name. Each Single Program Page's "Donate Now" opens exactly its own form in a new tab. Linking records nothing: an outbound
 * click is never a donation, and conversions still come only from verified references (lib/donation-tracking.ts).
 */
export const OFFICIAL_PROGRAMME_FORMS = {
  "social-solidarity": "https://givebutter.com/social-solidarity-household-resilience-meki-n6arkx",
  health: "https://givebutter.com/health-access-coverage-quality-meki-ymdyaz",
  education: "https://givebutter.com/education-meki-rzzxdn",
  "economic-empowerment": "https://givebutter.com/economic-empowerment-labor-market-activation-meki-j5pbt1",
  housing: "https://givebutter.com/housing-safe-living-conditions-meki-sohryl",
  wash: "https://givebutter.com/wash-environment-climate-resilience-meki-g3yt3b",
  "emergency-response": "https://givebutter.com/emergency-response-meki-uf7eja",
  "heritage-culture": "https://givebutter.com/heritage-culture-identity-meki-7josl6",
  "scientific-research": "https://givebutter.com/scientific-research-research-ecosystem-meki-wdfkx4",
} as const;

export type ProgrammeSlug = keyof typeof OFFICIAL_PROGRAMME_FORMS;

/** The approved form for this programme slug (host-checked), or null for any other slug — never another programme's form. */
export function programmeDonationUrl(slug: string): string | null {
  if (!Object.prototype.hasOwnProperty.call(OFFICIAL_PROGRAMME_FORMS, slug)) return null;
  const url = OFFICIAL_PROGRAMME_FORMS[slug as ProgrammeSlug];
  return isOfficialFormUrl(url) ? url : null;
}

/**
 * Global floating "Donate" button destination (same brief): MEKI's general Givebutter campaign. Deliberately NOT the Gala Zeffy form.
 * It is the same Givebutter campaign that hosts Gala ticketing (OFFICIAL_GALA_FORMS.ticket), as specified by the client.
 */
export const GLOBAL_DONATE_FORM = OFFICIAL_GALA_FORMS.ticket;
export const globalDonateUrl = () => (isOfficialFormUrl(GLOBAL_DONATE_FORM) ? GLOBAL_DONATE_FORM : null);
