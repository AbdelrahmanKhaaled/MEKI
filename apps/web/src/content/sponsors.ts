import type { GalaCms } from "@/lib/gala-cms";
import type { Locale } from "@/lib/i18n";

/**
 * Sponsors approved by MEKI and shipped with the site as version-controlled assets (approved logo → repository → deployment).
 *
 * Al Salem Holding — MEKI voice message, 9 Dec 2026: ONE sponsor, and the supplied file is the ONLY logo used for it; show it on the
 * Home page and on the Gala page. The file is published exactly as supplied (public/images/sponsors/alsalem-holding.png): no
 * variants, no recolouring, no filters. No website address was supplied, so the logo is not a link (never guess a URL).
 *
 * Gala partners added by editors in the CMS (Admin → Gala → Settings → Gala page → Sponsorship, e.g. Bokra / The Waterway) are kept
 * and shown after these; a CMS entry with the same name as an approved sponsor is dropped so a sponsor never appears twice.
 */
export type SponsorLogo = {
  src: string;
  /** Intrinsic size of the supplied file (pixels). */
  width: number;
  height: number;
  /**
   * Only for a supplied file whose mark sits on a large empty, transparent canvas: the width ÷ height of the centred window the tile
   * shows. The whole mark lies inside that window with margin to spare (checked against the PNG by tests/sponsors.test.mjs); only
   * empty canvas falls outside it. Without `frame` the logo is shown whole with `object-contain`.
   */
  frame?: number;
};
export type Sponsor = {
  id: string;
  /** Accessible name (image alt text): the sponsor's name as written in its logo. */
  name: string;
  /** Verified website only (https). None supplied → the logo is not clickable. */
  href?: string;
  logo: SponsorLogo;
};

export const SPONSORS: readonly Sponsor[] = [
  {
    id: "alsalem-holding",
    name: "Al Salem Holding",
    // 2161 × 2161 transparent PNG; the black mark spans x 22–78 %, y 44–56 % of the canvas. A 7:2 window (y 35.7–64.3 %) frames it.
    logo: { src: "/images/sponsors/alsalem-holding.png", width: 2161, height: 2161, frame: 7 / 2 },
  },
];

/** Home page "Sponsors" section copy. The Arabic is a development-team draft for MEKI review (docs/MEKI_ARABIC_CONTENT_FOR_APPROVAL.md). */
export const SPONSORS_COPY: Record<Locale, { eyebrow: string; title: string; newTab: string }> = {
  en: { eyebrow: "Sponsors", title: "With thanks to our sponsors.", newTab: "(opens in a new tab)" },
  ar: { eyebrow: "الرعاة", title: "شكرًا لرعاتنا.", newTab: "(يفتح في علامة تبويب جديدة)" },
};

const sameName = (a: string, b: string) => a.trim().replace(/\s+/g, " ").toLowerCase() === b.trim().replace(/\s+/g, " ").toLowerCase();

/** Gala partner list: approved sponsors first, then the published CMS partners that are not already listed (no duplicates). */
export function withApprovedSponsors(partners: GalaCms["partners"], sponsors: readonly Sponsor[] = SPONSORS): GalaCms["partners"] {
  const approved: GalaCms["partners"] = sponsors.map((s) => ({
    name: s.name,
    ...(s.href ? { href: s.href } : {}),
    image: { src: s.logo.src, alt: s.name, w: s.logo.width, h: s.logo.height },
    ...(s.logo.frame ? { frame: s.logo.frame } : {}),
  }));
  return [...approved, ...partners.filter((p) => !sponsors.some((s) => sameName(s.name, p.name)))];
}
