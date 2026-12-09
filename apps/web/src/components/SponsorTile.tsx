import Image from "next/image";
import type { ReactNode } from "react";
import type { GalaImage } from "@/lib/gala-cms";

/**
 * One sponsor / partner logo card (Home "Sponsors" and the Gala "Partners" list). The logo is never recoloured, filtered or stretched:
 *  - a CMS partner logo is shown whole with `object-contain`;
 *  - an approved repository logo with a `frame` (content/sponsors.ts) sits on a large empty transparent canvas, so the card shows the
 *    centred `frame` window of that canvas — the whole mark is inside it with margin (tests/sponsors.test.mjs), only empty canvas is outside.
 * The card is plain white so a dark mark on a transparent canvas stays legible. A link is added only for a verified https address.
 */
export function SponsorTile({ name, href, image, frame, newTab, size = "md" }: { name: string; href?: string; image: GalaImage; frame?: number; newTab: string; size?: "md" | "lg" }) {
  const link = (content: ReactNode, className?: string) =>
    href ? (
      <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${name} ${newTab}`} className={className}>
        {content}
      </a>
    ) : (
      content
    );

  if (frame) {
    return (
      <li className={`w-full overflow-hidden rounded-2xl border border-stone-line bg-white ${size === "lg" ? "max-w-72 sm:max-w-80" : "max-w-70"}`} data-sponsor={name}>
        {link(
          <span className="relative block w-full" style={{ aspectRatio: frame }}>
            <Image src={image.src} alt={name} fill sizes={size === "lg" ? "(min-width: 640px) 320px, 288px" : "280px"} className="object-cover" />
          </span>,
          "block",
        )}
      </li>
    );
  }

  const logo = <Image src={image.src} alt={name} width={image.w ?? 320} height={image.h ?? 160} sizes="200px" className="h-14 w-auto max-w-[200px] object-contain" />;
  return (
    <li className="grid min-h-20 place-items-center rounded-2xl border border-stone-line bg-white px-6 py-3" data-sponsor={name}>
      {link(logo)}
    </li>
  );
}
