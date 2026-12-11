import type { ReactNode } from "react";
import type { GalaCms } from "@/lib/gala-cms";
import type { Locale } from "@/lib/i18n";
import { GALA_SPONSOR_COPY, GALA_SPONSOR_GROUPS, type GalaSponsorGroup, type GalaSponsorGroupId } from "@/content/gala-sponsors";
import { Pattern } from "../Decor";
import { SponsorTile } from "../SponsorTile";

/**
 * Gala sponsor logos, laid out like the client's partner slide (content/gala-sponsors.ts): Strategic → Lead → Community / Official
 * Timekeeping / With the Support Of, then the unclassified sponsors. Deep Green panel with gold group headings, as on the slide.
 * Logos are plain <img>s (the files are already optimised, transparent PNGs): width is set, height follows the file, so nothing is
 * ever cropped or stretched. Logical properties only, so Arabic mirrors (group and logo order read right-to-left).
 */
function Heading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h4 id={id} className="mb-6 text-balance text-center font-sans text-[0.8rem] font-bold uppercase leading-snug tracking-[0.16em] text-glow rtl:text-base rtl:normal-case rtl:tracking-normal sm:text-sm">
      {children}
    </h4>
  );
}

function Logos({ group, labelledBy, column = false }: { group: GalaSponsorGroup; labelledBy: string; column?: boolean }) {
  return (
    <ul aria-labelledby={labelledBy} className={`m-0 flex list-none items-center justify-center p-0 ${column ? "flex-col gap-8" : "flex-wrap gap-x-12 gap-y-8 sm:gap-x-16"}`}>
      {group.sponsors.map((s) => (
        <li key={s.id} data-sponsor={s.name} className="w-[min(100%,calc(var(--w)*0.72))] shrink-0 sm:w-[min(100%,var(--w))]" style={{ ["--w" as string]: `${s.w}px` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={s.src} alt={s.name} width={s.width} height={s.height} loading="lazy" decoding="async" className={s.backdrop === "ivory" ? "block h-auto w-full rounded-xl bg-limestone p-2.5 ring-1 ring-harvest-gold/40 sm:p-3" : "block h-auto w-full"} />
        </li>
      ))}
    </ul>
  );
}

export function GalaSponsorLogos({ locale, partners, newTab, title }: { locale: Locale; partners: GalaCms["partners"]; newTab: string; title: ReactNode }) {
  const c = GALA_SPONSOR_COPY[locale];
  const by = (id: GalaSponsorGroupId) => GALA_SPONSOR_GROUPS.find((g) => g.id === id)!;
  const block = (id: GalaSponsorGroupId, opts?: { column?: boolean; className?: string }) => (
    <div key={id} data-sponsor-group={id} className={`flex min-w-0 flex-col ${opts?.className ?? ""}`}>
      <Heading id={`sponsors-${id}`}>{c[id]}</Heading>
      <div className="flex flex-1 items-center justify-center">
        <div className="w-full">
          <Logos group={by(id)} labelledBy={`sponsors-${id}`} column={opts?.column} />
        </div>
      </div>
    </div>
  );
  return (
    <div className="mt-12" data-testid="gala-partners">
      {title}
      <div className="relative isolate overflow-hidden rounded-3xl bg-deep-green px-5 py-12 sm:px-10 sm:py-14 lg:px-14 lg:py-16">
        <Pattern opacity={0.06} className="-z-10" />
        <div className="mx-auto max-w-5xl space-y-14 lg:space-y-16">
          {block("strategic")}
          {block("lead")}
          {/* Slide's bottom row: three columns separated by thin gold rules (horizontal rules when stacked on phones) */}
          <div className="grid gap-12 md:grid-cols-[1fr_1fr_1.3fr] md:gap-0">
            {block("community", { className: "md:pe-6" })}
            {block("timekeeping", { className: "border-t border-harvest-gold/50 pt-12 md:border-s md:border-t-0 md:px-6 md:pt-0" })}
            {block("support", { column: true, className: "border-t border-harvest-gold/50 pt-12 md:border-s md:border-t-0 md:ps-6 md:pt-0" })}
          </div>
          {partners.length > 0 && (
            <div data-sponsor-group="other" className="border-t border-harvest-gold/30 pt-12">
              <Heading id="sponsors-other">{c.other}</Heading>
              {/* Al Salem Holding (tier not specified by the client) + any published CMS partner not listed above — white cards keep dark logos legible */}
              <ul aria-labelledby="sponsors-other" className="m-0 flex list-none flex-wrap items-center justify-center gap-6 p-0">
                {partners.map((p) => (
                  <SponsorTile key={p.name} name={p.name} href={p.href} image={p.image} frame={p.frame} newTab={newTab} />
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
