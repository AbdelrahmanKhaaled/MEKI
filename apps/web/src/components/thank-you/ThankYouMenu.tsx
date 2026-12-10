"use client";

import { useEffect, useState } from "react";
import s from "./thank-you.module.css";

export interface MenuLink {
  href: string;
  label: string;
  lang?: string;
}

/** The design's hamburger, made functional: a disclosure listing the main MEKI pages (and the language switch). */
export function ThankYouMenu({ links, label, closeLabel }: { links: MenuLink[]; label: string; closeLabel: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <>
      <button type="button" className={s.menu} aria-expanded={open} aria-controls="ty-menu" aria-label={open ? closeLabel : label} onClick={() => setOpen((v) => !v)}>
        <i />
        <i />
        <i />
      </button>
      <nav id="ty-menu" hidden={!open} className={s.menuPanel} aria-label={label}>
        <ul>
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} {...(l.lang ? { lang: l.lang, hrefLang: l.lang } : {})}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
