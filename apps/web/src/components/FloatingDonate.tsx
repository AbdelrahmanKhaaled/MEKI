import { Heart } from "lucide-react";
import { getPages } from "@/content/pages";
import type { Locale } from "@/lib/i18n";
import { globalDonateUrl } from "@/lib/official-forms";

/**
 * Site-wide floating "Donate" button (client brief, 30 Nov 2026). Rendered ONCE by the locale layout, so every public page gets exactly
 * one. Destination: MEKI's general Givebutter campaign (lib/official-forms.ts GLOBAL_DONATE_FORM) — never the Gala Zeffy form.
 *
 * Placement is pure CSS (globals.css .floating-donate): logical `inset-inline-end`, so it sits bottom-right in English (LTR) and
 * bottom-left in Arabic (RTL); safe-area insets respected; lifted above the Gala page's mobile sticky ticket bar while that bar shows.
 * Entrance, glow and the soft white particles are CSS animations only (no JS loop) and are disabled under prefers-reduced-motion. An outbound click records nothing.
 */
export function FloatingDonate({ locale }: { locale: Locale }) {
  const url = globalDonateUrl();
  if (!url) return null;
  const c = getPages(locale).floatingDonate;
  const newTab = getPages(locale).programDetail.donate.newTab;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer external"
      referrerPolicy="no-referrer"
      className="floating-donate btn btn-gold btn-glow"
      aria-label={`${c.aria} ${newTab}`}
      data-testid="floating-donate"
      data-ga-event="donate_click"
      data-ga-location="floating"
    >
      {/* Decorative only: a clipped light sweep and soft white puffs that drift up from the button (CSS, transform/opacity only; static under reduced motion). */}
      <span className="fd-clip" aria-hidden="true" />
      <span className="fd-bubbles" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <i key={i} />
        ))}
      </span>
      <Heart className="size-5 shrink-0" aria-hidden="true" fill="currentColor" />
      <span>{c.label}</span>
    </a>
  );
}
