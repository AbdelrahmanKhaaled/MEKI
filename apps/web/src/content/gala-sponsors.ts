import type { GalaCms } from "@/lib/gala-cms";
import type { Locale } from "@/lib/i18n";

/**
 * Gala page sponsor presentation — the client's partner slide (references/client/gala-update/partner slide.pdf, Dec 2026).
 * Groups, group order and logo order are the slide's. Only the Gala page uses this file; the Home "Sponsors" section keeps
 * content/sponsors.ts untouched.
 *
 * Deliberately NOT shown: "Spring of Dignity International" (the slide's "in partnership with" line) — not a sponsor.
 *
 * Al Salem Holding (approved earlier, content/sponsors.ts) has NO tier on the slide, so it is listed AFTER the confirmed groups in an
 * unclassified "Additional sponsors" group, pending MEKI's decision. Published CMS partners go there too, unless they are already
 * one of the confirmed sponsors below (matched by name or alias) so nobody is ever shown twice.
 *
 * Logos are shown exactly as supplied (never redrawn or recoloured). All are light/gold artwork made for dark backgrounds, so the
 * Gala sponsor panel is Deep Green, like the slide. Sources are documented per entry; no website was supplied for anyone → no links.
 */
export type GalaSponsorLogo = {
  id: string;
  /** Accessible name (alt): the name as written in the logo. */
  name: string;
  /** Other spellings used by CMS entries / briefs; used only to prevent duplicates. */
  aliases: string[];
  src: string;
  /** Intrinsic pixel size of the production file. */
  width: number;
  height: number;
  /** Rendered width on desktop (px); about 70 % of it on phones. The height follows the file's own ratio. */
  w: number;
  /** Only for artwork too dark for the Deep Green panel: a subtle ivory plate behind the (unmodified) logo. */
  backdrop?: "ivory";
};
export type GalaSponsorGroupId = "strategic" | "lead" | "community" | "timekeeping" | "support";
export type GalaSponsorGroup = { id: GalaSponsorGroupId; sponsors: GalaSponsorLogo[] };

const dir = "/images/sponsors/";
const logo = (l: GalaSponsorLogo) => l;

export const GALA_SPONSOR_GROUPS: readonly GalaSponsorGroup[] = [
  {
    id: "strategic",
    sponsors: [
      // MEKI final order (Dec 2026, overrides the slide): Khaled Abdullah Foundation first, then Bayt El Khebra.
      // NB the supplied file is named "Beit elkhebra/Logo.pdf" but contains this foundation's logo (vector → PNG). Its dark green artwork
      // is unreadable on the Deep Green panel, so it alone sits on a subtle ivory plate; the artwork itself is untouched.
      logo({ id: "khaled-abdullah-foundation", name: "Khaled Abdullah Foundation – مؤسسة خالد عبد الله", aliases: ["khaled bin abdullah foundation", "khaled abdullah foundation", "khaled abdallah foundation", "مؤسسة خالد بن عبدالله", "مؤسسة خالد عبد الله"], src: `${dir}khaled-bin-abdullah-foundation.png`, width: 1043, height: 1484, w: 108, backdrop: "ivory" }),
      // Source: Beit elkhebra/brand all.pdf (vector → PNG).
      logo({ id: "bayt-el-khebra", name: "Bayt El Khebra – بيت الخبرة", aliases: ["bayt el khebra", "beit el khebra", "beit elkhebra", "بيت الخبرة"], src: `${dir}bayt-el-khebra.png`, width: 1400, height: 554, w: 250 }),
    ],
  },
  {
    id: "lead",
    sponsors: [
      // Bokra / Giza / Soma Bay: the white / gold dark-background artwork exactly as placed on the slide (vector → PNG)
      logo({ id: "bokra", name: "Bokra", aliases: ["bokra"], src: `${dir}bokra.png`, width: 1123, height: 382, w: 280 }),
      logo({ id: "giza", name: "Giza Spinning & Weaving Co.", aliases: ["giza", "giza systems", "giza spinning & weaving co.", "giza spinning and weaving"], src: `${dir}giza-spinning-weaving.png`, width: 474, height: 587, w: 124 }),
      logo({ id: "somabay", name: "Soma Bay", aliases: ["soma bay", "somabay"], src: `${dir}somabay.png`, width: 1256, height: 548, w: 300 }),
    ],
  },
  { id: "community", sponsors: [logo({ id: "waterway", name: "Waterway", aliases: ["waterway", "the waterway"], src: `${dir}waterway.png`, width: 1132, height: 184, w: 250 })] },
  // Supplied white PNG "White waqtun english + arabic" (3123 px, downscaled)
  { id: "timekeeping", sponsors: [logo({ id: "waqtun", name: "Waqtun – وقت", aliases: ["waqtun", "وقت"], src: `${dir}waqtun.png`, width: 1400, height: 340, w: 280 })] },
  {
    id: "support",
    sponsors: [
      // Supplied "AZZA_FAHMY_Seal_arabe_H_RVB_gold.png" (5951 px, downscaled). Gold on dark, as on the slide.
      logo({ id: "azza-fahmy", name: "Azza Fahmy – عزة فهمي", aliases: ["azza fahmy", "عزة فهمي"], src: `${dir}azza-fahmy.png`, width: 1400, height: 205, w: 330 }),
      // CLIENT APPROVAL NEEDED: Sponsors.xlsx lists "El Sergany" with no signing/package and Logos = "Not yet", yet the slide shows it.
      logo({ id: "mahmoud-el-sirgany", name: "Mahmoud El Sirgany – محمود السرجاني", aliases: ["mahmoud el sirgany", "mahmoud el sergany", "el sergany", "el sirgany", "sergany", "محمود السرجاني"], src: `${dir}mahmoud-el-sirgany.png`, width: 766, height: 633, w: 150 }),
    ],
  },
];

export const GALA_SPONSOR_COPY: Record<Locale, Record<GalaSponsorGroupId | "other", string>> = {
  en: {
    strategic: "Strategic Partners",
    lead: "Lead Partners",
    community: "Community Partners",
    timekeeping: "Official Timekeeping Partner",
    support: "With the Support Of",
    other: "Additional Sponsors",
  },
  ar: {
    strategic: "الشركاء الاستراتيجيون",
    lead: "الشركاء الرئيسيون",
    community: "شركاء المجتمع",
    timekeeping: "الشريك الرسمي لضبط الوقت",
    support: "بدعم من",
    other: "رعاة آخرون",
  },
};

const norm = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();
const CONFIRMED_NAMES = new Set(GALA_SPONSOR_GROUPS.flatMap((g) => g.sponsors.flatMap((s) => [s.name, ...s.aliases])).map(norm));

/**
 * Drops every published CMS partner that is already one of the confirmed sponsors above (matched by name or alias, any spelling /
 * case / spacing). Gala assets then put Al Salem Holding (content/sponsors.ts, no tier given) in front of what is left, which is
 * the "Additional sponsors" group: Al Salem exactly once, then genuinely different CMS partners.
 */
export function withoutConfirmedSponsors(cmsPartners: GalaCms["partners"]): GalaCms["partners"] {
  return cmsPartners.filter((p) => !CONFIRMED_NAMES.has(norm(p.name)));
}
