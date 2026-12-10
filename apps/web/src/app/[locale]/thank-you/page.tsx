import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { getPages, pageHref, NAV_ORDER } from "@/content/pages";
import { getThankYou, THANK_YOU_SOCIAL } from "@/content/thank-you";
import { ShareButton } from "@/components/thank-you/ShareButton";
import { ThankYouMenu } from "@/components/thank-you/ThankYouMenu";
import s from "@/components/thank-you/thank-you.module.css";

/**
 * Generic post-payment "Thank you" page (client design) — ONE page, two languages. It is a landing destination for payment
 * providers and is reachable by direct URL only: not in the navigation, the footer or the sitemap, and noindex.
 * It is purely static: it reads no query string, calls no API, and records no purchase/donation/conversion event (the shared
 * layout's ordinary page-view tracking is unchanged). Visiting it proves nothing about a payment; payment status comes only from
 * verified server-side provider notifications.
 */
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const c = getThankYou(locale);
  return {
    title: c.metaTitle,
    description: c.metaDescription,
    robots: { index: false, follow: false },
    referrer: "no-referrer",
  };
}

const ICON = {
  facebook: "M13.5 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.5-1.5h1.6V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21z",
  instagram:
    "M12 7.3A4.7 4.7 0 1 0 12 16.7 4.7 4.7 0 0 0 12 7.3zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm6-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0zM16.4 3H7.6A4.6 4.6 0 0 0 3 7.6v8.8A4.6 4.6 0 0 0 7.6 21h8.8a4.6 4.6 0 0 0 4.6-4.6V7.6A4.6 4.6 0 0 0 16.4 3zm2.9 13.4a2.9 2.9 0 0 1-2.9 2.9H7.6a2.9 2.9 0 0 1-2.9-2.9V7.6a2.9 2.9 0 0 1 2.9-2.9h8.8a2.9 2.9 0 0 1 2.9 2.9z",
  linkedin:
    "M4.5 9.2h3.2v10.3H4.5zM6.1 4.1a1.85 1.85 0 1 1 0 3.7 1.85 1.85 0 0 1 0-3.7zM10.3 9.2h3.07v1.4h.05c.43-.81 1.47-1.67 3.03-1.67 3.24 0 3.84 2.13 3.84 4.9v5.67h-3.2v-5.03c0-1.2-.02-2.74-1.67-2.74-1.67 0-1.93 1.3-1.93 2.65v5.12h-3.2z",
} as const;

export default async function ThankYouPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const c = getThankYou(locale);
  const nav = getPages(locale).nav;
  const home = pageHref(locale, "home");
  const other = locale === "en" ? "ar" : "en";
  const menu = [
    ...NAV_ORDER.map((k) => ({ href: pageHref(locale, k), label: nav[k] })),
    { href: `/${other}/thank-you`, label: c.language, lang: other },
  ];
  const social = (["facebook", "instagram", "linkedin"] as const).map((k) => ({ key: k, href: THANK_YOU_SOCIAL[k], label: c.social[k] }));
  return (
    <div className={s.page}>
      {/* The client's page has no floating Donate button; the shared layout adds one to every page, so it is hidden here only. */}
      <style>{".floating-donate{display:none!important}"}</style>
      <header className={s.header}>
        <a href={home} className={s.logo}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/thank-you/logo-green.png" alt={c.logoAlt} width={1600} height={486} />
        </a>
        <ThankYouMenu links={menu} label={c.menu} closeLabel={c.menuClose} />
      </header>
      <main id="main" className={s.hero}>
        <div className={s.icon}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/thank-you/meki-icon-green.png" alt="" width={450} height={453} />
        </div>
        <p className={s.eb}>{c.eyebrow}</p>
        <h1>
          {c.titleBefore}
          <em>{c.titleEm}</em>
          {c.titleAfter}
        </h1>
        <p>{c.p1}</p>
        <p>{c.p2}</p>
        <div className={s.rule} />
        <p className={s.small}>{c.receipt}</p>
        <div className={s.share}>
          <p>
            <strong>{c.shareLead}</strong>
            {c.shareText}
          </p>
          <div className={s.btns}>
            <ShareButton locale={locale} label={c.shareButton} title={c.shareTitle} text={c.shareMessage} copied={c.shareCopied} failed={c.shareFailed} />
            <a className={s.btn} href={home}>
              {c.home}
            </a>
          </div>
        </div>
      </main>
      <footer className={s.footer}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/thank-you/logo-ivory.png" alt={c.logoAlt} width={2960} height={899} />
        <p className={s.tag}>{c.tagline}</p>
        <p className={s.mission}>{c.mission}</p>
        <div className={s.soc}>
          {social.map((x) => (
            <a key={x.key} href={x.href} aria-label={x.label} target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={ICON[x.key]} />
              </svg>
            </a>
          ))}
        </div>
        <div className={s.links}>
          <b>{c.quickLinks}</b>
          <a href={pageHref(locale, "about")}>{c.links.about}</a>
          <a href={pageHref(locale, "programs")}>{c.links.programs}</a>
          <a href={pageHref(locale, "give")}>{c.links.involved}</a>
          <a href={pageHref(locale, "contact")}>{c.links.contact}</a>
        </div>
        <p className={s.copy}>
          {c.copy}
          <a href={`mailto:${c.email}`}>{c.email}</a>
        </p>
      </footer>
    </div>
  );
}
