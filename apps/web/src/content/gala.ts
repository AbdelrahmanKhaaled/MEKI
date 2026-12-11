/**
 * MEKI Gala Night — page content (Phase 5A).
 *
 * Provenance:
 *  [C] confirmed by the client (latest brief): title, date, venue, individual ticket (guest's own name),
 *      experience elements, "Program subject to change."
 *  [C] MEKI update, 19 November 2026: USD 500 per guest (supersedes USD 750), capacity 350, event hours: 3:30–8:00 PM (final, from the client's agenda graphic, Dec 2026)
 *      America/New_York, and the agenda "The Evening in a Glimpse" (three acts, 3:30–8:00 PM; see gala-agenda.ts). Speakers: TO BE CONFIRMED —
 *      the agenda shows roles only; no speaker name is published until MEKI confirms it. Zeffy's form price/capacity are
 *      SDI-side and still to be verified (docs/55).
 *  [C] MEKI "Website Comments.docx", 21 November 2026 (Phase 13B): "Refined Refreshments" replaces the alcohol-free card
 *      (exact client text); Arrival and Transfers content removed; dietary options Gluten-free, Vegan, Vegetarian, Nut allergy,
 *      Dairy-free; Gala venue pictures requested (authentic photos not yet supplied — rendered only from the published
 *      EVENT_VENUE CMS section, never stock or unrelated images). Captions follow "Title – Place".
 *  [C] "MEKI-US Website Edits for the IT Team" (22 Nov 2026, Gala items 14–23): photos instead of graphics, "Set-menu dinner",
 *      "Virgin bar", no "Craft display" (no sales or merchandise table), "The evening at a glance", "Welcome reception",
 *      "Opening with our host, Raya Abirached" (name confirmed in writing in that document), host section, venue cross street
 *      and ZIP, one ticket per guest with no plus-one, "Sponsor now" once the packages are supplied. Photos, the sponsorship
 *      packages, partner logos and a contact email come ONLY from the Gala CMS sections (Admin → Gala → Settings → Gala page).
 *  [P] proposed microcopy by the development team — needs MEKI approval.
 *  [T] TO BE CONFIRMED — shown to visitors only as an honest "to be confirmed" state; never invented.
 *
 * Not published here (kept out of the public page until approved): sponsorship tiers/prices/benefits (see
 * PROPOSED_SPONSORSHIP, development preview only), the six supported causes, payment,
 * refund and tax answers (fiscal sponsor), any booking/checkout flow.
 * The Arabic translation is approved.
 */

/** One agenda moment: local time (America/New_York), title, optional role/description (never an unconfirmed speaker name). */
export type TimelineItem = { time: string; title: string; note?: string; highlight?: boolean };
/** One act of the agenda ("The Evening in a Glimpse"). */
export type TimelineAct = { label: string; title: string; time: string; items: TimelineItem[] };
export type FaqItem = { q: string; a: string; pending?: boolean };
export type SponsorTier = { name: string; price: string; tagline: string; exclusive?: boolean; benefits: string[] };

export type GalaDict = {
  contactEmail?: string | null;
  meta: { title: string; description: string };
  draftNote: string;
  hero: { eyebrow: string; title: string; line: string; date: string; time: string; venue: string; cta: string; ctaNote: string; ctaNoteOpen: string };
  purpose: { eyebrow: string; title: string; body: string[] };
  /** `code` links a card to its CMS item (EVENT_HIGHLIGHTS) for the card photo and any edited wording. */
  experience: { eyebrow: string; title: string; intro: string; items: { code: string; title: string; text: string }[];};
  /** Host section (item 17). The photo comes only from the published EVENT_SPEAKERS section (code "host"). */
  host: { eyebrow: string; name: string; line: string };
  /** Featured performer / speaker cards shown under the host (names and captions come from FEATURED_GUESTS). */
  guests: { eyebrow: string };
  /** Supporting disclosure under every ticket-booking button. */
  taxNote: string;
  /** Generic (tier-agnostic) booking disclosure: labels each tier so the $500 deductible amount is never applied to the Junior Ticket. */
  taxNotes: { standardLabel: string; standard: string; juniorLabel: string; junior: string };
  timeline: { eyebrow: string; title: string; hours: string; acts: TimelineAct[]; note: string };
  /** Phase 13B: arrival/transport removed at MEKI's request. `photos` labels the venue-photo gallery (photos come from the CMS). */
  venue: { eyebrow: string; title: string; name: string; address: string; mapLabel: string; photos: string };
  /** `contact` is shown only with a contact email published by MEKI (EVENT_CONTACT section or Site settings). */
  attendance: { eyebrow: string; title: string; ticket: string; price: string; rules: string[]; guestNote: string; note: string; contact: string; bookNow?: string; perGuest: string; securePayment: string;
    /** Tier labels + the approved $250 Junior Ticket (MEKI, Dec 2026). */
    standardName: string; sticky: { standard: string; junior: string; priceFmt: string; cta: string }; junior: { name: string; price: string; tagline: string; standardTagline: string; benefits: string[]; bookNow: string; taxNote: string } };
  /** `cta` opens the sponsorship page; `packagesCta` opens the sponsorship packages PDF alongside it. */
  sponsorship: { eyebrow: string; title: string; body: string; packagesTitle: string; seats: string; pending: string; previewLabel: string; cta: string; packagesCta: string; partners: string; newTab: string; pdf: string; docNote: string; contact?: string };
  /** Alt text of the venue logo (venue area only). */
  venueLogoAlt: string;
  /** "Why we gather" photo gallery label (photos only from the published EVENT_ABOUT section). */
  purposePhotos: string;
  follow: { title: string; text: string };
  causes: { eyebrow: string; title: string; intro: string };
  /** Phase 12B: `donationRefund` is shown only once MEKI approved publishing SDI's policy; `cancellationsQ` identifies the item
   *  whose answer is replaced by the separately approved ticket refund policy. */
  faq: { eyebrow: string; title: string; pendingLabel: string; items: FaqItem[]; donationRefund: FaqItem; cancellationsQ: string };
  booking: {
    eyebrow: string;
    title: string;
    book: { title: string; text: string; cta: string; status: string };
    give: { title: string; text: string; cta: string; status: string; projectText: string; openStatus: string; closedStatus: string; newTab: string };
  };
  back: string;
};

/** MEKI final content (1 Dec 2026): exact supporting disclosure shown beneath every ticket-booking button. Legal wording, kept verbatim in both languages. */
export const TICKET_TAX_NOTE = "USD 250 is tax deductible to the extent permitted by law.";
/** Arabic wording supplied by MEKI (Dec 2026) for the Arabic pages. */
export const TICKET_TAX_NOTE_AR = "250 دولارًا أمريكيًا قابلة للخصم الضريبي بالقدر الذي يسمح به القانون.";
/** MEKI-approved (Dec 2026): the $250 Junior Ticket is deductible, but NO deductible amount is approved — never state one. */
export const JUNIOR_TAX_NOTE = "This ticket is tax deductible to the extent permitted by law.";
export const JUNIOR_TAX_NOTE_AR = "هذه التذكرة قابلة للخصم الضريبي بالقدر الذي يسمح به القانون.";
export const getTaxNote = (locale: string) => (locale === "ar" ? TICKET_TAX_NOTE_AR : TICKET_TAX_NOTE);

export const galaEn: GalaDict = {
  meta: {
    title: "Every Light Counts — MEKI Gala Night",
    description: "Join MEKI for an evening in New York on Saturday, December 12, 2026, where every guest's light joins a shared illumination.",
  },
  draftNote: "",
  hero: {
    eyebrow: "MEKI Gala Night",
    title: "Every Light Counts",
    line: "A black-tie charity dinner in New York, hosted by Raya Abirached with Hamza Namira live.", // audit #16: MEKI confirmed the Gala has no single exclusive cause, so no "Your seat supports…" sentence
    date: "Date: Saturday, December 12, 2026",
    time: "Time: 3:30 – 8:00 PM (New York time)",
    venue: "Venue: 583 Park Avenue, New York",
    cta: "Reserve Your Seat",
    ctaNote: "Booking details are being confirmed.",
    ctaNoteOpen: "Booking is open. Standard Ticket: USD 500. Junior Ticket: USD 250.", // audit #2 — shown only when a booking destination is really available
  },
  purpose: {
    eyebrow: "Why we gather",
    title: "Every Contribution Matters. Together, We Transform Lives.",
    body: [
      "Every act of generosity has the power to change a life. When we come together, that power multiplies, creating opportunities, empowering communities, and building a brighter, more sustainable future.", // [P] per Gala PDF (copy drafted)
      "MEKI’s inaugural gala brings together individuals, philanthropists, and institutions united by a shared belief: meaningful and lasting change is achieved through collective action.",
      "Each light represents a contribution, a commitment, and a promise of hope. Together, they symbolize the very essence of MEKI.",
      "Lasting Change, Built Together.",
    ],
  },
  experience: {
    eyebrow: "The experience",
    title: "An evening designed with care.",
    intro: "What to expect on the night.",
    items: [
      { code: "black-tie", title: "Black-tie evening", text: "An elegant, formal setting in the heart of New York." },
      { code: "dinner", title: "Set-menu dinner", text: "A plated, halal set menu." }, // [C] item 19
      { code: "bar", title: "Virgin Drinks", text: "A curated selection of fresh juices, premium teas, coffee, and sparkling beverages, thoughtfully served throughout the evening" }, // [C] title: MEKI confirmation 24 Nov 2026 (supersedes "Virgin bar"); text: exact client text, 21 Nov 2026
      { code: "lamps", title: "Lamp-lighting moment", text: "Every guest's light joins the shared illumination." },
      // [C] item 19: "Craft display" removed — there is no sales or merchandise table.
      { code: "auction", title: "Live auction", text: "A live auction during the evening." }, // brands not named (confirmed 22 Nov)
    ],
  },
  host: { eyebrow: "Your host", name: "Raya Abirached", line: "Your host for the evening." }, // [C] item 17
  guests: { eyebrow: "Featured guests" },
  taxNote: TICKET_TAX_NOTE,
  taxNotes: { standardLabel: "Standard Ticket (USD 500)", standard: TICKET_TAX_NOTE, juniorLabel: "Junior Ticket (USD 250)", junior: JUNIOR_TAX_NOTE },
  timeline: {
    eyebrow: "The program",
    title: "The evening at a glance", // [C] item 20
    hours: "Saturday, December 12, 2026 · 3:30 – 8:00 PM, New York time",
    acts: [
      {
        label: "Act I",
        title: "The Spark",
        time: "3:30 – 5:10 PM",
        items: [
          { time: "3:30 PM", title: "Where Connections Begin", note: "Cocktail reception" },
          { time: "4:30 PM", title: "The First Spark", note: "Raya Abirached · Master of Ceremonies" },
          { time: "4:45 PM", title: "A Vision Beyond Borders", note: "Misr El-Kheir Keynote Speech" },
          { time: "5:00 PM", title: "The Legacy Behind the Light", note: "Film" },
          { time: "5:05 PM", title: "Bridges of Goodwill", note: "H.E. Ambassador Tamer El Miligy · Consul General of Egypt in New York" },
        ],
      },
      {
        label: "Act II",
        title: "The Power of Giving",
        time: "5:10 – 6:20 PM",
        items: [
          { time: "5:10 PM", title: "A Legacy of Giving", note: "Mr. Beshir Shousha" },
          { time: "5:20 PM", title: "The Art of Giving", note: "Live Auction · 4 Exclusive Pieces + A Surprise", highlight: true },
          { time: "5:45 PM", title: "Every Light Has a Story", note: "Film" },
          { time: "5:50 PM", title: "Voices That Illuminate" },
          { time: "6:00 PM", title: "The Moment to Make It Count", note: "Paddle Raise · The Great Exchange: Light Your Lamp", highlight: true },
        ],
      },
      {
        label: "Act III",
        title: "A Shared Celebration",
        time: "6:20 – 8:00 PM",
        items: [
          { time: "6:20 PM", title: "A Table of Shared Purpose", note: "Dinner" },
          { time: "6:55 PM", title: "A Celebration of Shared Light", note: "Live Performance · Hamza Namira", highlight: true },
          { time: "7:40 PM", title: "The Light Carries On", note: "Dessert, coffee & closing" },
        ],
      },
    ],
    note: "Speakers to be confirmed. Program subject to change.",
  },
  venue: {
    eyebrow: "The venue",
    title: "583 Park Avenue, New York",
    name: "Park Avenue, New York",
    // [C] item 21: cross street and ZIP code (583 Park Avenue is at East 63rd Street, New York, NY 10065 — public venue listings).
    address: "583 Park Avenue (at East 63rd Street), New York, NY 10065", // [C] MEKI confirmation, 24 Nov 2026
    mapLabel: "View on map",
    photos: "Venue photographs",
  },
  attendance: {
    eyebrow: "Attendance",
    title: "Join us for the evening.",
    ticket: "Individual ticket",
    standardName: "Standard Ticket", sticky: { standard: "Standard", junior: "Junior", priceFmt: "${n}", cta: "View Ticket Options" },
    price: "USD 500",
    junior: {
      name: "Junior Ticket",
      price: "USD 250",
      tagline: "Standing reception with a buffet selection.",
      standardTagline: "Plated halal dinner.",
      benefits: ["Access to the gala's upper-level wings", "Standing reception", "Selection of buffet food", "Access to the evening's entertainment", "Access to fundraising activities"],
      bookNow: "Reserve Junior Ticket",
      taxNote: JUNIOR_TAX_NOTE,
    },
    bookNow: "Reserve Your Seat", // audit #25: one name for every booking button
    perGuest: "{price} per guest",
    securePayment: "Secure payment by our fiscal sponsor, Spring of Dignity International (SDI), on Givebutter.",
    rules: ["Cocktail hour", "Plated halal dinner", "Live performance by Hamza Namira", "Live auction", "Black-tie evening at 583 Park Avenue"], // audit #13
    guestNote: "Tickets are in each guest's name. Coming with someone? Buy one ticket for each guest.",
    note: "Ticket reservations and payments are securely processed through our fiscal sponsor, Spring of Dignity International. By clicking “Reserve Your Seat,” you will be redirected to the dedicated payment platform to complete your reservation",
    contact: "Questions? Email {email}",
  },
  sponsorship: {
    eyebrow: "Sponsorship",
    title: "Light the evening with us.",
    body: "MEKI welcomes partners who share its commitment to lasting change.",
    packagesTitle: "Six partnership levels",
    seats: "{n} seats",
    pending: "Sponsorship opportunities are being finalized. Details will be shared once they are confirmed.",
    previewLabel: "Development preview · proposed, not validated · not public",
    cta: "Sponsor now", // [C] item 23 — official Givebutter sponsorship page
    packagesCta: "Sponsorship packages", // opens the official Sponsorship Packages PDF alongside Sponsor now
    partners: "Sponsors", // heading of the sponsor logo list (MEKI, Dec 2026)
    newTab: "(opens in a new tab)",
    pdf: "Sponsorship packages, PDF, opens in a new tab",
    // Wording from the PDF itself (p. 10): informational only — no checkout, no acceptance implied.
    docNote: "Sponsorship packages (PDF). All amounts are proposed contributions; benefits are subject to final agreement and availability.",
    contact: "For inquiries, email {email}",
  },
  venueLogoAlt: "583 Park Avenue, New York",
  purposePhotos: "Photographs of the evening",
  follow: { title: "Follow us", text: "Follow MEKI for news about the Gala and our programs." },
  causes: {
    eyebrow: "Supported causes",
    title: "What your light supports.",
    intro: "",
  },
  faq: {
    eyebrow: "Questions",
    title: "Good to know",
    pendingLabel: "To be confirmed",
    items: [
      { q: "Dress code", a: "Black tie." },
      { q: "Dining and dietary requirements", a: "The Standard Ticket includes a plated halal dinner; the Junior Ticket includes a standing reception with a buffet selection. Other dietary requirements: gluten-free, vegan, vegetarian, nut allergy and dairy-free." },
      { q: "Accessibility", a: "The venue is accessible." },
      { q: "Venue", a: "583 Park Avenue, New York." },
      { q: "Bookings", a: "Your booking is confirmed by email from SDI/Givebutter after payment. Tickets are automatically sent to the buyer's email address through SDI and Givebutter." },
      { q: "Cancellations", a: "Tickets are not refundable. Tickets are non-transferable." },
      { q: "Receipts", a: "SDI emails your receipt after payment. Spring of Dignity International is a registered 501(c)(3) nonprofit organization (EIN: 42-2797838). For the Standard Ticket (USD 500), USD 250 is tax deductible to the extent permitted by law. The Junior Ticket (USD 250) is also tax deductible to the extent permitted by law." },
      // SDI-confirmed Gala wording (30 Nov 2026), verbatim. Gala only — never extended to programme or general giving. No policy URL supplied.
      { q: "Zakat", a: "Donations made to gala are Zakat-eligible, subject to the criteria and guidelines outlined in our Zakat Policy." },
    ],
    donationRefund: { q: "Donation refunds", a: "Donations to the Gala campaign are not refundable, as stated by our fiscal sponsor, Spring of Dignity International (SDI)." },
    cancellationsQ: "Cancellations",
  },
  booking: {
    eyebrow: "Booking & giving",
    title: "Book your place at the gala",
    book: {
      title: "Book your place",
      text: "Saturday, December 12, 2026, 3:30 PM. 583 Park Avenue, New York. Standard Ticket: USD 500 per guest, black tie, with a plated halal dinner. Junior Ticket: USD 250, with a standing reception. Host: Raya Abirached. Reserve an individual ticket in your own name.",
      cta: "Reserve Your Seat",
      status: "Booking is open.",
    },
    give: {
      title: "Donate without attending",
      text: "Support the Gala campaign even if you cannot join us.",
      cta: "Donate without attending",
      status: "Online giving is now available.",
      projectText: "Gala gifts support {project} through our fiscal sponsor, Spring of Dignity International (SDI).",
      openStatus: "Opens SDI's secure donation form on Zeffy. SDI receives the gift and issues your receipt.",
      closedStatus: "The Gala donation campaign has closed. Thank you to everyone who gave.",
      newTab: "(opens in a new tab)",
    },
  },
  back: "Back to home",
};

export const galaAr: GalaDict = {
  meta: {
    title: "لكل نور أثر — أمسية MEKI الخيرية",
    description: "انضموا إلى MEKI في أمسية بنيويورك يوم السبت 12 ديسمبر 2026، يلتقي فيها نور كل ضيف في إضاءة مشتركة.",
  },
  draftNote: "",
  hero: {
    eyebrow: "أمسية MEKI الخيرية",
    title: "لكل نور أثر",
    line: "عشاء خيري بزيّ رسمي (بلاك تاي) في نيويورك، تقدّمه رايا أبي راشد، مع حفل حيّ للفنان حمزة نمرة.",
    date: "التاريخ: السبت، 12 ديسمبر 2026",
    time: "الوقت: 3:30 – 8:00 مساءً (بتوقيت نيويورك)",
    venue: "المكان: 583 بارك أفينيو، نيويورك ",
    cta: "احجز مقعدك",
    ctaNote: "تفاصيل الحجز قيد التأكيد.",
    ctaNoteOpen: "باب الحجز مفتوح. التذكرة العادية: 500 دولار أمريكي. تذكرة جونيور: 250 دولارًا أمريكيًا.",
  },
  purpose: {
    eyebrow: "لماذا نجتمع",
    title: "كل مساهمة تصنع فارقًا. معًا، نُغيّر حياة الناس.",
    body: [
      "كل عمل من أعمال العطاء يمتلك القدرة على تغيير حياة إنسان. وعندما نتحد معًا، تتضاعف هذه القدرة، لنصنع الفرص، ونمكّن المجتمعات، ونبني مستقبلًا أكثر إشراقًا واستدامة.",
      "تجمع الأمسية الافتتاحية لـ MEKI نخبة من الأفراد والفاعلين في مجال العمل الخيري والمؤسسات، متحدين حول إيمان مشترك بأن التغيير الحقيقي والمستدام يتحقق من خلال العمل الجماعي.",
      "يمثل كل نور مساهمةً والتزامًا ووعدًا بالأمل. وعندما تجتمع هذه الأنوار، فإنها تجسد جوهر رسالة MEKI.",
      "تغييرٌ مستدام، نصنعه معًا.",
    ],
  },
  experience: {
    eyebrow: "التجربة",
    title: "أمسية صُمّمت بعناية.",
    intro: "ما ينتظركم في الأمسية.",
    items: [
      { code: "black-tie", title: "أمسية رسمية", text: "أجواء أنيقة ورسمية في قلب نيويورك." },
      { code: "dinner", title: "عشاء بقائمة محددة", text: "قائمة طعام حلال محددة تُقدَّم على المائدة." },
      { code: "bar", title: "مشروبات منعشة", text: "تشكيلة مختارة من العصائر الطازجة والشاي الفاخر والقهوة والمشروبات الفوّارة، تُقدَّم بعناية طوال الأمسية" },
      { code: "lamps", title: "لحظة إضاءة المصابيح", text: "يلتقي نور كل ضيف في الإضاءة المشتركة." },
      { code: "auction", title: "مزاد حي", text: "مزاد حي خلال الأمسية." },
    ],
  },
  host: { eyebrow: "مقدّمة الأمسية", name: "رايا أبي راشد", line: "مقدّمة أمسيتكم." },
  guests: { eyebrow: "ضيوف الأمسية" },
  taxNote: TICKET_TAX_NOTE_AR,
  taxNotes: { standardLabel: "التذكرة العادية (500 دولار أمريكي)", standard: TICKET_TAX_NOTE_AR, juniorLabel: "تذكرة جونيور (250 دولارًا أمريكيًا)", junior: JUNIOR_TAX_NOTE_AR },
  timeline: {
    eyebrow: "البرنامج",
    title: "الأمسية في لمحة",
    hours: "السبت 12 ديسمبر 2026 · ‏3:30 – 8:00 مساءً بتوقيت نيويورك",
    acts: [
      {
        label: "الفصل الأول",
        title: "الشرارة",
        time: "3:30 – 5:10 م",
        items: [
          { time: "3:30 م", title: "حيث تبدأ الصلات", note: "حفل استقبال كوكتيل" },
          { time: "4:30 م", title: "الشرارة الأولى", note: "رايا أبي راشد · مقدّمة الحفل" },
          { time: "4:45 م", title: "رؤية تتجاوز الحدود", note: "الكلمة الرئيسية لمصر الخير" },
          { time: "5:00 م", title: "الإرث وراء النور", note: "فيلم" },
          { time: "5:05 م", title: "جسور النوايا الحسنة", note: "سعادة السفير تامر المليجي · القنصل العام لمصر في نيويورك" },
        ],
      },
      {
        label: "الفصل الثاني",
        title: "قوة العطاء",
        time: "5:10 – 6:20 م",
        items: [
          { time: "5:10 م", title: "إرث من العطاء", note: "السيد بشير شوشة" },
          { time: "5:20 م", title: "فن العطاء", note: "مزاد حي · 4 قطع حصرية + مفاجأة", highlight: true },
          { time: "5:45 م", title: "لكل نور حكاية", note: "فيلم" },
          { time: "5:50 م", title: "أصوات تُضيء" },
          { time: "6:00 م", title: "لحظة تصنع الفرق", note: "نداء التبرع (Paddle Raise) · التبادل الكبير: أَضِئ مصباحك", highlight: true },
        ],
      },
      {
        label: "الفصل الثالث",
        title: "احتفال مشترك",
        time: "6:20 – 8:00 م",
        items: [
          { time: "6:20 م", title: "مائدة الهدف المشترك", note: "العشاء" },
          { time: "6:55 م", title: "احتفال بالنور المشترك", note: "عرض حي · حمزة نمير", highlight: true },
          { time: "7:40 م", title: "يستمر النور", note: "حلوى وقهوة وختام" },
        ],
      },
    ],
    note: "المتحدثون قيد التأكيد. البرنامج قابل للتغيير.",
  },
  venue: {
    eyebrow: "المكان",
    title: "583 بارك أفينيو، نيويورك",
    name: "بارك أفينيو، نيويورك",
    address: "583 بارك أفينيو (عند الشارع 63 الشرقي)، نيويورك، NY 10065",
    mapLabel: "عرض على الخريطة",
    photos: "صور المكان",
  },
  attendance: {
    eyebrow: "الحضور",
    title: "انضموا إلينا في الأمسية.",
    ticket: "تذكرة فردية",
    standardName: "التذكرة العادية", sticky: { standard: "العادية", junior: "جونيور", priceFmt: "{n}$", cta: "عرض خيارات التذاكر" },
    price: "500 دولار أمريكي",
    junior: {
      name: "تذكرة جونيور",
      price: "250 دولارًا أمريكيًا",
      tagline: "حفل استقبال وقوفًا مع تشكيلة من البوفيه.",
      standardTagline: "عشاء حلال يُقدَّم على المائدة.",
      benefits: ["دخول إلى الأجنحة العلوية للأمسية", "حفل استقبال وقوفًا", "تشكيلة مختارة من أطعمة البوفيه", "الاستمتاع بفقرات الأمسية الترفيهية", "المشاركة في أنشطة جمع التبرعات"],
      bookNow: "احجز تذكرة جونيور",
      taxNote: JUNIOR_TAX_NOTE_AR,
    },
    bookNow: "احجز مقعدك",
    perGuest: "{price} للضيف الواحد",
    securePayment: "الدفع آمن عبر الجهة الراعية مالياً Spring of Dignity International (SDI) على Givebutter.",
    rules: ["ساعة الكوكتيل", "عشاء حلال يُقدَّم على المائدة", "حفل حيّ للفنان حمزة نمرة", "مزاد حيّ", "أمسية بزيّ رسمي (بلاك تاي) في 583 بارك أفينيو"],
    guestNote: "التذاكر مسجّلة باسم كل ضيف. هل ستحضر برفقة أحد؟ يرجى شراء تذكرة لكل ضيف.",
    note: "تتم معالجة حجوزات التذاكر والمدفوعات بأمان من خلال راعينا المالي Spring of Dignity International. عند الضغط على «احجز مقعدك»، سيتم تحويلك إلى منصة الدفع المخصصة لإتمام عملية الحجز.",
    contact: "لديك سؤال؟ راسلنا على {email}",
  },
  sponsorship: {
    eyebrow: "الرعاية",
    title: "أضيئوا الأمسية معنا.",
    body: "ترحب MEKI بالشركاء الذين يشاركونها التزامها بتغيير دائم.",
    packagesTitle: "ست مستويات للشراكة",
    seats: "{n} مقاعد",
    pending: "فرص الرعاية قيد الاستكمال، وستُعلن تفاصيلها بعد تأكيدها.",
    previewLabel: "معاينة للتطوير · مقترح وغير معتمد · غير منشور",
    cta: "كن راعيًا الآن",
    packagesCta: "باقات الرعاية",
    partners: "الرعاة",
    newTab: "(يفتح في علامة تبويب جديدة)",
    pdf: "باقات الرعاية، ملف PDF، يفتح في علامة تبويب جديدة",
    docNote: "باقات الرعاية (PDF). جميع المبالغ مساهمات مقترحة، والمزايا رهن الاتفاق النهائي والتوافر.",
    contact: "للاستفسارات، تواصل معنا عبر {email}",
  },
  venueLogoAlt: "583 بارك أفينيو، نيويورك",
  purposePhotos: "صور من الأمسية",
  follow: { title: "تابعونا", text: "تابعوا MEKI للاطلاع على أخبار الأمسية وبرامجنا." },
  causes: { eyebrow: "القضايا المدعومة", title: "ما يدعمه نورك.", intro: "" },
  faq: {
    eyebrow: "أسئلة",
    title: "معلومات مفيدة",
    pendingLabel: "قيد التأكيد",
    items: [
      { q: "الزي", a: "زي رسمي (بلاك تاي)." },
      { q: "الطعام والاحتياجات الغذائية", a: "تشمل التذكرة العادية عشاءً حلالًا يُقدَّم على المائدة، بينما تشمل تذكرة جونيور استقبالًا وقوفًا مع تشكيلة من البوفيه. الاحتياجات الغذائية الأخرى: خالٍ من الغلوتين، نباتي صرف، نباتي، حساسية المكسرات، وخالٍ من الألبان." },
      { q: "إمكانية الوصول", a: "المكان مجهز بالكامل لإمكانية الوصول." },
      { q: "المكان", a: "583 بارك أفينيو، نيويورك." },
      { q: "الحجز", a: "يتم تأكيد حجزك عبر بريد إلكتروني من SDI/Givebutter بعد الدفع. تُرسَل التذاكر تلقائيًا إلى البريد الإلكتروني للمشتري عبر SDI وGivebutter." },
      { q: "الإلغاء", a: "التذاكر غير قابلة للاسترداد. التذاكر غير قابلة للتحويل." },
      { q: "الإيصالات", a: "ترسل SDI إيصالك بالبريد الإلكتروني بعد الدفع. منظمة Spring of Dignity International منظمة غير ربحية مسجّلة بموجب القسم 501(c)(3) (الرقم الضريبي EIN: 42-2797838). بالنسبة إلى التذكرة العادية (500 دولار أمريكي)، فإن 250 دولارًا أمريكيًا قابلة للخصم الضريبي بالقدر الذي يسمح به القانون. وتذكرة جونيور (250 دولارًا أمريكيًا) قابلة للخصم الضريبي أيضًا بالقدر الذي يسمح به القانون." },
      { q: "الزكاة", a: "التبرعات المقدَّمة للأمسية مؤهلة للزكاة، وفقاً للمعايير والإرشادات الواردة في سياسة الزكاة الخاصة بنا." },
    ],
    donationRefund: { q: "استرداد التبرعات", a: "التبرعات لحملة الأمسية غير قابلة للاسترداد، وفق ما أكدته الجهة الراعية مالياً Spring of Dignity International (SDI)." },
    cancellationsQ: "الإلغاء",
  },
  booking: {
    eyebrow: "الحجز والعطاء",
    title: "احجز مكانك في الأمسية",
    book: { title: "احجز مقعدك", text: "السبت 12 ديسمبر 2026، 3:30 مساءً. 583 بارك أفينيو، نيويورك. التذكرة العادية: 500 دولار أمريكي للضيف، بزيّ رسمي (بلاك تاي)، مع عشاء حلال مُقدَّم على المائدة. تذكرة جونيور: 250 دولارًا أمريكيًا، مع استقبال وقوف. التقديم: رايا أبي راشد. احجز تذكرة فردية باسمك.", cta: "احجز مقعدك", status: "باب الحجز مفتوح." },
    give: {
      title: "تبرّع دون حضور",
      text: "ادعم حملة الأمسية حتى لو تعذّر حضورك.",
      cta: "تبرّع دون حضور",
      status: "خدمة التبرع عبر الإنترنت متاحة الآن.",
      projectText: "تدعم تبرعات الأمسية {project} عبر الجهة الراعية مالياً Spring of Dignity International (SDI).",
      openStatus: "يفتح نموذج التبرع الآمن الخاص بـ SDI على Zeffy. تتلقى SDI التبرع وتُصدر إيصالك.",
      closedStatus: "اختُتمت حملة تبرعات الأمسية. شكراً لكل من تبرّع.",
      newTab: "(يفتح في علامة تبويب جديدة)",
    },
  },
  back: "العودة إلى الرئيسية",
};

export const getGala = (locale: "en" | "ar"): GalaDict => (locale === "ar" ? galaAr : galaEn);

/**
 * PROPOSED sponsorship tiers from "Gala Page.pdf" — every package is marked "to be validated" there.
 * Rendered ONLY in a non-production development preview (NEXT_PUBLIC_GALA_PREVIEW=1). Never public.
 */
export const PROPOSED_SPONSORSHIP: SponsorTier[] = [
  {
    name: "Nova Partner",
    price: "USD 40,000",
    tagline: "The brightest light in the room.",
    exclusive: true,
    benefits: ["“Presented in partnership with” the evening", "Table of 10, front section, with a VIP welcome", "Logo on the invitation and at the top of the Gala page", "Thanked from the stage at the welcome and the close"],
  },
  {
    name: "Aurora Partner",
    price: "USD 20,000",
    tagline: "Light that spreads across the evening.",
    benefits: ["Table of 10, with dedicated registration", "Half-page profile in the printed program", "Insert in every guest gift", "Thanked from the stage at the close"],
  },
  {
    name: "Star Partner",
    price: "USD 10,000",
    tagline: "A light that guides the way.",
    benefits: ["Five seats at the Gala", "Logo on the photo wall and the partners page", "Shared partners slide on the screens", "Thanked collectively from the stage and on social media"],
  },
];

/**
 * Audit #21 — the six partnership levels, taken ONLY from the approved Sponsorship Packages PDF (public/gala/sponsorship-packages.pdf,
 * pages 2–3: level, contribution, seats, one-line description). Benefits beyond that line stay in the PDF. The Arabic lines are a
 * development-team draft for MEKI review (the PDF is English only). Not a checkout: each card links to SDI's official sponsorship page.
 */
export type SponsorPackage = { name: string; nameAr: string; price: string; seats: number; line: { en: string; ar: string } };
export const SPONSOR_PACKAGES: SponsorPackage[] = [
  { name: "Luminary", nameAr: "لوميناري", price: "USD 100,000", seats: 30, line: { en: "Exclusive presenting partner, with event naming and premier host-led recognition", ar: "الشريك الرئيسي الحصري، مع تسمية الفعالية وتكريم مميز من مقدّمة الحفل" } },
  { name: "Beacon", nameAr: "بيكون", price: "USD 70,000", seats: 20, line: { en: "Premier leadership partner, recognized directly after Luminary", ar: "شريك قيادي متميز، يُكرَّم مباشرةً بعد لوميناري" } },
  { name: "Nova", nameAr: "نوڤا", price: "USD 40,000", seats: 10, line: { en: "Lead partner with a premium table and dedicated spotlight", ar: "شريك رائد مع طاولة مميزة وفقرة تسليط ضوء خاصة" } },
  { name: "Aurora", nameAr: "أورورا", price: "USD 20,000", seats: 10, line: { en: "A full hosted table with recognition at the gala", ar: "طاولة كاملة مع تكريم خلال الأمسية" } },
  { name: "Star", nameAr: "ستار", price: "USD 10,000", seats: 5, line: { en: "Gala seats with collective logo recognition", ar: "مقاعد في الأمسية مع إبراز الشعار ضمن الشركاء" } },
  { name: "Spark", nameAr: "سبارك", price: "USD 3,000", seats: 2, line: { en: "Patron name recognition for individuals and families", ar: "ذكر اسم الراعي للأفراد والعائلات" } },
];

/**
 * MEKI final content (1 Dec 2026): Hamza Namira (live performance) and Beshir Shousha (narrative content creator) — names and captions
 * exactly as supplied by MEKI. No Arabic name/caption was supplied for Hamza Namira, so none is invented.
 */
export type FeaturedGuest = { id: string; name: string; nameAr?: string; roleEn: string; roleAr?: string; src: string; w: number; h: number };
export const FEATURED_GUESTS: FeaturedGuest[] = [
  { id: "hamza-namira", name: "Hamza Namira", roleEn: "Live Performance", src: "/gala/hamza-namira.jpeg", w: 650, h: 634 },
  { id: "beshir-shousha", name: "Beshir Shousha", nameAr: "بشير شوشة", roleEn: "Narrative content creator", roleAr: "صانع محتوى سردي", src: "/gala/beshir-shousha.jpeg", w: 650, h: 634 },
];

