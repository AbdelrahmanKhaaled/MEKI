"use client";

import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";

type StickyTicket = { label: string; price: string };

/**
 * Audit #8 — mobile-only bar fixed to the bottom of the Gala page. It summarises BOTH ticket tiers (compact, from the same dictionary
 * data as the Attendance cards) and offers ONE generic action that scrolls to the Attendance section, where each ticket card has its
 * own booking button. It starts no checkout and links nowhere external. It hides while the Attendance or booking section is on screen
 * (those have their own buttons) and never shows from tablet width up.
 */
export function GalaStickyCta({ label, tickets, scrollTo = "attendance", targetId = "booking" }: { label: string; tickets: StickyTicket[]; scrollTo?: string; targetId?: string }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const els = [targetId, scrollTo].map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    if (els.length === 0 || typeof IntersectionObserver === "undefined") return;
    const seen = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target));
        setHidden(seen.size > 0);
      },
      { threshold: 0.05 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [targetId, scrollTo]);

  return (
    <div
      data-testid="gala-sticky-cta"
      data-hidden={hidden ? "true" : "false"}
      aria-hidden={hidden || undefined}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-white/15 bg-deep-green-3/95 px-4 pt-3 backdrop-blur transition-transform duration-300 md:hidden ${hidden ? "pointer-events-none translate-y-full" : "translate-y-0"}`}
      style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
    >
      <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
        <ul className="m-0 flex min-w-0 list-none flex-col gap-0.5 p-0 text-sm font-bold leading-tight text-white" data-testid="gala-sticky-tickets">
          {tickets.map((t) => (
            <li key={t.label} className="flex min-w-0 items-baseline gap-1.5">
              <span className="truncate">{t.label}</span>
              <span dir="ltr" className="shrink-0 text-glow">{t.price}</span>
            </li>
          ))}
        </ul>
        <a href={`#${scrollTo}`} data-ga-event="view_ticket_options" data-ga-location="sticky" className="btn btn-gold btn-glow min-h-12 shrink-0 px-4 text-sm min-[360px]:px-5 min-[360px]:text-base" tabIndex={hidden ? -1 : undefined}>
          {label}
          <ChevronDown className="size-4" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
