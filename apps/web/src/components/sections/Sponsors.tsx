import type { Locale } from "@/lib/i18n";
import { SPONSORS, SPONSORS_COPY, type Sponsor } from "@/content/sponsors";
import { SponsorTile } from "../SponsorTile";

/**
 * Home page "Sponsors" band: the approved sponsors only (content/sponsors.ts), one card each, centred. Renders nothing without a sponsor.
 * Static (no carousel, no animation library): a single sponsor does not justify a slider.
 */
export function Sponsors({ locale, sponsors = SPONSORS }: { locale: Locale; sponsors?: readonly Sponsor[] }) {
  if (sponsors.length === 0) return null;
  const c = SPONSORS_COPY[locale];
  return (
    <section id="sponsors" aria-labelledby="sponsors-title" className="bg-limestone py-[clamp(4rem,8vw,7rem)]" data-testid="home-sponsors">
      <div className="container-x flex flex-col items-center text-center">
        <p data-reveal className="eyebrow mb-5">
          {c.eyebrow}
        </p>
        <h2 id="sponsors-title" data-reveal className="headline mb-10 text-ink sm:mb-12">
          {c.title}
        </h2>
        <ul data-reveal className="flex w-full flex-wrap items-center justify-center gap-6">
          {sponsors.map((s) => (
            <SponsorTile
              key={s.id}
              name={s.name}
              href={s.href}
              image={{ src: s.logo.src, alt: s.name, w: s.logo.width, h: s.logo.height }}
              frame={s.logo.frame}
              newTab={c.newTab}
              size="lg"
            />
          ))}
        </ul>
      </div>
    </section>
  );
}
