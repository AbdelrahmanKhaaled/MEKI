import { ArrowUpRight, Heart, Lock } from "lucide-react";
import type { PagesDict } from "@/content/pages";
import { programmeDonationUrl } from "@/lib/official-forms";

/**
 * Single Program Page — "Donate Now" (client brief "Final Program Donation Links", 30 Nov 2026).
 * MEKI approved one dedicated Givebutter form per programme. The URL is looked up by the route SLUG in lib/official-forms.ts
 * (OFFICIAL_PROGRAMME_FORMS), so a programme can never open another programme's form. The link opens in a new tab with no opener
 * and no referrer. Nothing is charged, created or recorded here: the gift, receipt and payment status belong to the hosted form, and
 * an outbound click is never treated as a donation.
 *
 * Replaces the Phase 12B restricted-donation notice, the preview amount picker and the API-hosted form branch on these pages.
 * If a slug ever has no valid approved form, nothing is rendered (no greyed-out or "coming soon" payment state).
 */
export function ProgrammeDonate({ p, slug, name }: { p: PagesDict["programDetail"]; slug: string; name: string }) {
  const url = programmeDonationUrl(slug);
  if (!url) return null;
  const titleId = `programme-donate-${slug}`;
  return (
    <section
      id="give"
      aria-labelledby={titleId}
      className="relative rounded-[2rem] border border-stone-line bg-paper p-6 shadow-[0_40px_80px_-50px_rgb(11_59_48/0.55)] sm:p-9"
      data-testid="programme-donate"
      data-programme={slug}
    >
      <span aria-hidden="true" className="absolute inset-x-10 top-0 h-1 rounded-b-full bg-gradient-to-r from-harvest-gold via-glow to-harvest-gold" />
      <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-text">{p.donate.eyebrow}</p>
      <h3 id={titleId} className="mb-6 text-[clamp(1.6rem,3vw,2.2rem)] leading-tight">
        {p.donate.title.replace("{program}", name)}
      </h3>
      <div className="mb-6 flex items-center gap-3 rounded-2xl bg-limestone px-4 py-3 text-sm">
        <Heart className="size-4 shrink-0 text-meki-green" aria-hidden="true" />
        <span>
          <span className="block text-xs font-bold uppercase tracking-[0.16em] text-body-grey">{p.donate.designatedTo}</span>
          <span className="font-bold text-ink">{name}</span>
        </span>
      </div>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer external"
        referrerPolicy="no-referrer"
        className="btn btn-gold btn-glow min-h-14 w-full text-base"
        data-testid="programme-donate-now"
        data-ga-event="programme_donation_click"
        data-ga-programme={slug}
      >
        <Heart className="size-4" aria-hidden="true" />
        {p.donate.cta}
        <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
        <span className="sr-only">{` — ${name} ${p.donate.newTab}`}</span>
      </a>
      <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-body-grey">
        <Lock className="size-3.5 shrink-0" aria-hidden="true" />
        {p.donate.note}
      </p>
    </section>
  );
}
