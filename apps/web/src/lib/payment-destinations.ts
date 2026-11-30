/**
 * Payment-destination readiness map (Customer Journey release, 30 Nov 2026).
 * Pure module (no React / no path aliases) so it runs under `node --test`.
 *
 * WHAT THIS IS: one place that records, per payment purpose and per programme, which SDI platform is proposed, which URL / designation
 * is VERIFIED, and whether the website may link to it. It never activates anything by itself:
 *   - Every MEKI-approved hosted destination (Gala ticket / donation / sponsor, nine programme forms, global Donate) is defined ONLY in
 *     lib/official-forms.ts.
 *   - MEKI's own intent flow (/give form, reference before checkout) stays behind the API's SDI-agreement gate (apps/api giving.rules.ts →
 *     GENERAL_/PROGRAMME_GIVING_AUTHORIZED, SDI_PROGRAMME_FORM_URLS, SDI_PROGRAMME_DESIGNATION_CONFIRMED) — unchanged.
 *
 * SOURCES: SDI voice notes + screenshots in references/customer-journey (30 Nov 2026). SDI RECOMMENDS the allocation below;
 * MEKI has NOT yet confirmed it, and SDI has not re-shared its four links. So:
 *   - no URL, Appeal Code or Fund label is invented here;
 *   - a Givebutter Appeal Code (campaign-level setting) and a Zeffy fund answer (donor-facing question) are different things and are
 *     stored in different fields — never interchangeable;
 *   - observed SDI options are listed verbatim but NOT assigned to programmes until MEKI + SDI confirm the mapping in writing.
 */

export type Platform = "givebutter" | "zeffy";
export type Readiness = "live" | "switch-gated" | "awaiting-confirmation" | "inside-provider-checkout";

export type PaymentPurpose = {
  purpose: "galaTicket" | "galaTicketAddOnDonation" | "galaSponsorship" | "galaDonation" | "generalDonation" | "programmeDonation";
  /** platform the website links to today (null = none) */
  current: Platform | null;
  /** platform SDI recommended on 30 Nov 2026 (not yet confirmed by MEKI) */
  sdiRecommended: Platform;
  readiness: Readiness;
  /** what must happen before the website changes / activates this purpose */
  blocker: string | null;
};

export const PAYMENT_PURPOSES: readonly PaymentPurpose[] = [
  { purpose: "galaTicket", current: "givebutter", sdiRecommended: "givebutter", readiness: "switch-gated", blocker: null },
  // Added by the donor inside Givebutter's ticket checkout — the website has nothing to link or record.
  { purpose: "galaTicketAddOnDonation", current: "givebutter", sdiRecommended: "givebutter", readiness: "inside-provider-checkout", blocker: null },
  // Today: the client-requested Givebutter sponsors campaign (commit d990683). SDI recommends Zeffy (two steps, bank transfer) but the
  // Zeffy sponsorship URL has not been supplied and MEKI has not chosen. Switching = set OFFICIAL_GALA_FORMS.sponsor to the SDI Zeffy URL.
  { purpose: "galaSponsorship", current: "givebutter", sdiRecommended: "zeffy", readiness: "live", blocker: "MEKI to confirm Zeffy vs Givebutter; SDI to re-share the Zeffy sponsorship URL" },
  // The existing SDI Zeffy Gala form; it already asks "What fund would you like your donation to support?".
  { purpose: "galaDonation", current: "zeffy", sdiRecommended: "zeffy", readiness: "switch-gated", blocker: null },
  // The MEKI intent flow on /give still needs a written SDI agreement (GENERAL_GIVING_AUTHORIZED) + ZEFFY_DONATION_FORM_URL on the API.
  // Separately, the site-wide floating "Donate" links to the MEKI-approved general Givebutter campaign (official-forms GLOBAL_DONATE_FORM).
  { purpose: "generalDonation", current: "givebutter", sdiRecommended: "zeffy", readiness: "live", blocker: "API intent flow only: written SDI coverage + API env" },
  // One MEKI-approved Givebutter form per programme (official-forms OFFICIAL_PROGRAMME_FORMS), linked from each Single Program Page.
  { purpose: "programmeDonation", current: "givebutter", sdiRecommended: "givebutter", readiness: "live", blocker: null },
] as const;

/** Options SEEN in SDI's screenshots, verbatim. Reference only — never used for routing. */
export const SDI_OBSERVED_OPTIONS = {
  /** Givebutter campaign Settings → Appeals dropdown (one appeal per CAMPAIGN, not chosen by the donor in this screenshot). */
  givebutterAppeals: [
    { label: "Education;", code: "EDU" },
    { label: "Water, Sanitation and Hygiene (WASH)", code: "WAS" },
    { label: "Health;", code: "HLT" },
    { label: "Economic Empowerment and Labor Market Activation;", code: "ECO" },
    { label: "Emergency Response Gaza", code: "GAZ" },
    { label: "Housing and Safe Living Conditions.", code: "HOUS" },
  ],
  /** Zeffy Gala donation form → "What fund would you like your donation to support?" (visible part of the list; it scrolls). */
  zeffyGalaFundAnswers: ["Relief Fund", "Orphan Fund", "Education", "Water, Sanitation and Hygiene (WASH)", "Health", "Economic Empowerment and Labour Market Activation"],
  zeffyListComplete: false,
} as const;

export type ProgrammeDesignation = {
  slug: string;
  name: string;
  /** platform for this programme's gifts once approved (null = undecided) */
  platform: Platform | null;
  /** Givebutter Appeal Code — campaign-level; set ONLY once MEKI + SDI confirm it in writing */
  givebutterAppealCode: string | null;
  /** exact Zeffy fund answer the donor must pick — set ONLY once confirmed */
  zeffyFundAnswer: string | null;
  /** true only when MEKI and SDI confirmed this programme's designation in writing */
  designationVerified: boolean;
};

/**
 * The nine MEKI programmes. 30 Nov 2026 (later brief): MEKI approved one dedicated Givebutter form PER programme — the URLs live ONLY in
 * lib/official-forms.ts OFFICIAL_PROGRAMME_FORMS (same slugs). Each form IS the designation (one campaign per programme), so no Appeal
 * Code or Zeffy fund answer is needed or invented here; those fields stay null.
 */
export const PROGRAMME_DESIGNATIONS: readonly ProgrammeDesignation[] = [
  { slug: "social-solidarity", name: "Social Solidarity & Household Resilience" },
  { slug: "health", name: "Health Access, Coverage & Quality" },
  { slug: "education", name: "Education" },
  { slug: "economic-empowerment", name: "Economic Empowerment & Labor Market Activation" },
  { slug: "housing", name: "Housing & Safe Living Conditions" },
  { slug: "wash", name: "WASH, Environment & Climate Resilience" },
  { slug: "emergency-response", name: "Emergency Response" },
  { slug: "heritage-culture", name: "Heritage, Culture & Identity" },
  { slug: "scientific-research", name: "Scientific Research & Research Ecosystem" },
].map((p) => ({ ...p, platform: "givebutter" as const, givebutterAppealCode: null, zeffyFundAnswer: null, designationVerified: false }));

/**
 * The fund answer a donor must pick in SDI's Zeffy form for this programme — only when the designation is VERIFIED.
 * Shown as guidance next to an already-authorized programme form; it never makes a programme payable.
 */
export function verifiedZeffyFund(slug: string): string | null {
  const p = PROGRAMME_DESIGNATIONS.find((x) => x.slug === slug);
  return p && p.designationVerified && p.platform === "zeffy" && p.zeffyFundAnswer ? p.zeffyFundAnswer : null;
}
