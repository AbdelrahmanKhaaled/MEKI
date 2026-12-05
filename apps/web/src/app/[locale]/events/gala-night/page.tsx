import { approvedGalaAssets } from "@/content/gala-assets";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/i18n";
import { getPageContent } from "@/lib/content";
import { fetchPublicContent } from "@/lib/api";
import type { PublicEventFundraising, PublicGalaGivingOptions, PublicTicketing } from "@meki/api-client";
import { isTrustedHostedFormUrl } from "@/lib/booking";
import { donationHandoffUrl, ticketHandoffUrl } from "@/lib/official-forms";
import type { PublicEventPage } from "@/lib/venue-photos";
import { EMPTY_GALA_CMS, experienceCards, galaCmsFrom } from "@/lib/gala-cms";
import { getBookingCopy } from "@/content/booking";
import { publicRobots, siteOrigin, socialMeta } from "@/lib/site";
import { getGala, PROPOSED_SPONSORSHIP } from "@/content/gala";
import { MotionRoot } from "@/components/MotionRoot";
import { Header } from "@/components/Header";
import { DonateProvider } from "@/components/DonateProvider";
import { Footer } from "@/components/sections/FinalFooter";
import {
  GalaHero,
  GalaPurpose,
  GalaExperience,
  GalaHost,
  GalaVenue,
  GalaAttendance,
  SponsorshipSection,
  GalaCauses,
  GalaFaq,
  GalaBooking,
  type BookLink,
} from "@/components/gala/GalaSections";
import { GalaAgenda } from "@/components/gala/GalaAgenda";
import { GalaStickyCta } from "@/components/gala/GalaStickyCta";

export const revalidate = 300;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const g = getGala(locale);
  const path = `/${locale}/events/gala-night`;
  const alt = `${g.hero.title} — ${g.hero.eyebrow}`;
  return {
    metadataBase: siteOrigin(),
    title: g.meta.title,
    description: g.meta.description,
    alternates: { canonical: path, languages: { en: "/en/events/gala-night", ar: "/ar/events/gala-night", "x-default": "/en/events/gala-night" } },
    ...socialMeta({ title: g.meta.title, description: g.meta.description, locale, path, alt }),
    robots: publicRobots, // indexing waits for MEKI's launch approval (lib/site.ts PUBLIC_INDEXING)
  };
}

const DEFAULT_MAP = "https://www.google.com/maps/search/?api=1&query=583+Park+Avenue+New+York";

/** Minimal slice of GET /public/events/:slug (localized). Only returned once the event is approved AND published. */
type PublicEvent = { status?: string; mapUrl?: string | null; address?: string | null };

export default async function GalaNightPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const base = getGala(locale);
  const { t, liveCampaigns, site } = await getPageContent(locale);

  // Draft/unapproved events return 404 from the API, so nothing unpublished can ever surface here.
  // The page shell shows client-confirmed details either way; a published record may only refine the map link.
  const event = await fetchPublicContent<PublicEvent>(`/public/events/gala-night?locale=${locale}`);
  const mapUrl = event?.mapUrl && /^https:\/\//.test(event.mapUrl) ? event.mapUrl : DEFAULT_MAP;
  // Photos, host photo, sponsorship link, partner logos and contact email: ONLY from the published event's published landing-page
  // sections (Admin → Gala → Settings → Gala page). Nothing is rendered for a value MEKI has not published (lib/gala-cms.ts).
  const published = event ? galaCmsFrom(await fetchPublicContent<PublicEventPage>(`/public/events/gala-night/page?locale=${locale}`)) : EMPTY_GALA_CMS;
  const cms = approvedGalaAssets(published, locale);
  const venuePhotos = cms.venuePhotos;
  const address = base.venue.address;
  const contactEmail = cms.contactEmail ?? (site?.contactEmail && /^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(site.contactEmail) ? site.contactEmail : t.footer.email);

  // Booking opens only when the API says so (sales switch AND checkout available — or, in SDI-hosted mode, the hosted form
  // switch). Unpublished events return 404 -> closed.
  const ticketing = await fetchPublicContent<PublicTicketing>(`/public/events/gala-night/ticketing`);
  const hostedMode = ticketing?.mode === "zeffy_hosted";
  const bookingOpen = !!ticketing && ticketing.salesOpen && !ticketing.soldOut && (hostedMode ? !!ticketing.hosted?.available : ticketing.checkoutAvailable);

  // Single source of truth for the price: once the event is published, the ticketing API (the same value the booking
  // flow charges) replaces the static brief text. While the event is unpublished (API 404) the client-brief text stays.
  const apiPrice = ticketing?.ticket?.price && ticketing.ticket.currency && Number.isFinite(Number(ticketing.ticket.price))
    ? new Intl.NumberFormat(locale === "ar" ? "ar" : "en-US", { style: "currency", currency: ticketing.ticket.currency, currencyDisplay: "code", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(Number(ticketing.ticket.price))
    : undefined;

  // Phase 12B — the Gala project is named, SDI's donation form linked and the
  // refund wording published ONLY when the API says MEKI approved each of them (never inferred here).
  const fr = await fetchPublicContent<PublicEventFundraising>(`/public/events/gala-night/fundraising?locale=${locale}`);
  const giveUrl = fr?.giving.available && isTrustedHostedFormUrl(fr.giving.formUrl) ? fr.giving.formUrl : null;
  const projectNote = fr?.project?.name ? base.booking.give.projectText.replace("{project}", fr.project.name) : undefined;
  // Every donation starts with a MEKI reference. Closed gates lead to the explanatory preview.
  const galaGiving = giveUrl ? await fetchPublicContent<PublicGalaGivingOptions>(`/public/events/gala-night/giving-options?locale=${locale}`) : null;
  const intentHref = `/${locale}/events/gala-night/donate`;
  // Audit #1/#8/#25: ONE booking destination for every Reserve Your Seat button. SDI's official ticket form (released by the build-time
  // switch) is linked directly; otherwise the MEKI booking page. It is "active" (glows, sticky bar, "Booking is open") only when it really
  // sells tickets: an open API flow or the released official form.
  const officialTicketUrl = ticketHandoffUrl();
  const book: BookLink = !bookingOpen && officialTicketUrl ? { href: officialTicketUrl, external: true, active: true } : { href: `/${locale}/events/gala-night/book`, external: false, active: bookingOpen };
  const priceText = apiPrice ?? base.attendance.price;
  // Compact two-tier summary for the mobile bar, built from the same ticket prices as the Attendance cards (numeric amount only).
  const compact = (p: string) => base.attendance.sticky.priceFmt.replace("{n}", p.match(/\d[\d,.]*/)?.[0] ?? p);
  const stickyTickets = [
    { label: base.attendance.sticky.standard, price: compact(priceText) },
    { label: base.attendance.sticky.junior, price: compact(base.attendance.junior.price) },
  ];
  // MEKI decision (30 Nov 2026): Gala "Donate" goes DIRECTLY to SDI's Zeffy Gala donation form (no MEKI intermediary page).
  const galaDonationUrl = donationHandoffUrl();
  const give = { active: !!galaGiving?.available || !!galaDonationUrl, href: galaDonationUrl ?? intentHref, internal: !galaDonationUrl, status: galaGiving?.available || galaDonationUrl ? base.booking.give.openStatus : fr?.giving.campaignClosed ? base.booking.give.closedStatus : base.booking.give.status, note: projectNote };
  const g = {
    ...base,
    contactEmail,
    ...(cms.timeline && cms.timeline.acts.length > 0
      ? {
          timeline: {
            ...base.timeline,
            ...(cms.timeline.eyebrow ? { eyebrow: cms.timeline.eyebrow } : {}),
            ...(cms.timeline.title ? { title: cms.timeline.title } : {}),
            ...(cms.timeline.hours ? { hours: cms.timeline.hours } : {}),
            ...(cms.timeline.note ? { note: cms.timeline.note } : {}),
            acts: cms.timeline.acts,
          },
        }
      : {}),
    faq: {
      ...base.faq,
      items: [
        ...base.faq.items.map((it) => (fr?.ticketRefundPolicy && it.q === base.faq.cancellationsQ ? { q: it.q, a: fr.ticketRefundPolicy } : it)),
        ...(fr?.donationRefundNotice === "NON_REFUNDABLE" ? [base.faq.donationRefund] : []),
      ],
    },
  };

  // Proposed (unvalidated) sponsorship tiers: development preview only, never in a production build.
  const sponsorPreview = process.env.NODE_ENV !== "production" && process.env.NEXT_PUBLIC_GALA_PREVIEW === "1";
  const back = `/${locale}`;

  return (
    <DonateProvider t={t} locale={locale} liveCampaigns={liveCampaigns}>
      <Header t={t} locale={locale} current="gala" />
      <MotionRoot>
        <main id="main">
          <GalaHero g={g} image={cms.heroImage} book={book} price={priceText} />
          <GalaPurpose g={g} photos={cms.purposePhotos} />
          <GalaExperience g={g} cards={experienceCards(g, cms)} />
          <GalaHost g={g} host={cms.host} />
          {/* Approved agenda (26 Nov 2026): frontend-owned static config — independent of the CMS / event API / approval */}
          <GalaAgenda locale={locale} />
          <GalaVenue g={g} mapUrl={mapUrl} photos={venuePhotos} address={address} logo={cms.venueLogo} />
          <GalaAttendance g={g} price={apiPrice} book={book} />
          <SponsorshipSection g={g} tiers={sponsorPreview ? PROPOSED_SPONSORSHIP : undefined} sponsor={cms.sponsorship} partners={cms.partners} lang={locale} />
          {/* Six approved causes not yet supplied: renders nothing until approved, event-linked data exists. */}
          <GalaCauses g={g} causes={[]} />
          <GalaFaq g={g} />
          <GalaBooking g={g} book={book} bookStatus={bookingOpen ? (hostedMode ? getBookingCopy(locale).hosted.intro : getBookingCopy(locale).tickets.rule) : base.booking.book.status} give={give} disclosure={fr?.disclosures?.website ?? null} />
          <p className="bg-deep-green-3 pb-10 text-center">
            <a href={back} className="text-sm font-bold text-mint-line underline-offset-4 hover:text-white hover:underline">
              {g.back}
            </a>
          </p>
        </main>
        <Footer t={t} />
        {book.active && <GalaStickyCta label={g.attendance.sticky.cta} tickets={stickyTickets} />}
        {book.active && <div aria-hidden="true" className="h-20 bg-deep-green-3 md:hidden" />}
      </MotionRoot>
    </DonateProvider>
  );
}
