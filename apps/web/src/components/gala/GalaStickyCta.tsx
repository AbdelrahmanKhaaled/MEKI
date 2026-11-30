"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

/**
 * Audit #8 — mobile-only bar fixed to the bottom of the Gala page: the approved ticket price on one side, the gold "Reserve Your Seat"
 * button on the other. It is rendered only when a real ticket destination exists (the page decides), hides while the booking section
 * is on screen (that section has its own button) and never shows from tablet width up. It starts no checkout itself.
 */
export function GalaStickyCta({ label, priceLine, href, external, newTab, targetId = "booking" }: { label: string; priceLine: string; href: string; external: boolean; newTab: string; targetId?: string }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const el = document.getElementById(targetId);
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setHidden(entry.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, [targetId]);

  const cls = "btn btn-gold btn-glow min-h-12 shrink-0 px-6 text-base";
  return (
    <div
      data-testid="gala-sticky-cta"
      data-hidden={hidden ? "true" : "false"}
      aria-hidden={hidden || undefined}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-white/15 bg-deep-green-3/95 px-4 pt-3 backdrop-blur transition-transform duration-300 md:hidden ${hidden ? "pointer-events-none translate-y-full" : "translate-y-0"}`}
      style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
    >
      <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
        <p className="text-sm font-bold text-white">{priceLine}</p>
        {external ? (
          <a href={href} target="_blank" rel="noopener noreferrer external" referrerPolicy="no-referrer" className={cls} tabIndex={hidden ? -1 : undefined}>
            {label}
            <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
            <span className="sr-only">{` ${newTab}`}</span>
          </a>
        ) : (
          <Link href={href} className={cls} tabIndex={hidden ? -1 : undefined}>
            {label}
          </Link>
        )}
      </div>
    </div>
  );
}
