/**
 * MEKI Gala Night — the APPROVED agenda, owned by the frontend. Source of truth: the client's agenda graphic (references/client/gala-update/agenda.jpg, Dec 2026): three acts, 3:30–8:00 PM.
 * Deliberately NOT read from the CMS / public event API / event approval: the page shows this agenda even when
 * /api/v1/public/events/gala-night/page answers 404. Edit this file (and redeploy) until the dashboard is synchronised.
 * Times are America/New_York, PM (the footer says so, as the graphic does). A `note` may hold two lines (\n). Item `highlight` = the gold treatment.
 */
export type AgendaItem = { time: string; title: string; note: string; highlight?: boolean };
export type AgendaAct = { label: string; name: string; time: string; items: AgendaItem[] };
export type GalaAgendaCopy = {
  eyebrow: string;
  title: string;
  acts: AgendaAct[];
  footnote: string;
  brandLine: string;
  /** accessible name of the whole section */
  ariaLabel: string;
};

export const galaAgendaEn: GalaAgendaCopy = {
  eyebrow: "The Inaugural Gala · An Evening in Three Acts · 12 December 2026",
  title: "The Evening in a Glimpse",
  ariaLabel: "The Gala evening agenda",
  acts: [
    {
      label: "Act I",
      name: "The Spark",
      time: "3:30 – 5:10",
      items: [
        { time: "3:30", title: "Where Connections Begin", note: "Cocktail reception" },
        { time: "4:30", title: "The First Spark", note: "Raya Abirached · Master of Ceremonies" },
        { time: "4:45", title: "A Vision Beyond Borders", note: "Misr El-Kheir Keynote Speech" },
        { time: "5:00", title: "The Legacy Behind the Light", note: "Film" },
        { time: "5:05", title: "Bridges of Goodwill", note: "H.E. Ambassador Tamer El Miligy\nConsul General of Egypt in New York" },
      ],
    },
    {
      label: "Act II",
      name: "The Power of Giving",
      time: "5:10 – 6:20",
      items: [
        { time: "5:10", title: "A Legacy of Giving", note: "Mr. Beshir Shousha" },
        { time: "5:20", title: "The Art of Giving", note: "Live Auction · 4 Exclusive Pieces + A Surprise", highlight: true },
        { time: "5:45", title: "Every Light Has a Story", note: "Film" },
        { time: "5:50", title: "Voices That Illuminate", note: "" },
        { time: "6:00", title: "The Moment to Make It Count", note: "Paddle Raise · The Great Exchange: Light Your Lamp", highlight: true },
      ],
    },
    {
      label: "Act III",
      name: "A Shared Celebration",
      time: "6:20 – 8:00",
      items: [
        { time: "6:20", title: "A Table of Shared Purpose", note: "Dinner" },
        { time: "6:55", title: "A Celebration of Shared Light", note: "Live Performance · Hamza Namira", highlight: true },
        { time: "7:40", title: "The Light Carries On", note: "Dessert, coffee & closing" },
      ],
    },
  ],
  footnote: "All times PM · 583 Park Avenue, New York",
  brandLine: "Every Light Counts",
};

/** Arabic: names are transliterated (not translated); the Latin "Every Light Counts" brand line is kept as the brand. */
export const galaAgendaAr: GalaAgendaCopy = {
  eyebrow: "الحفل الافتتاحي · أمسية في ثلاثة فصول · 12 ديسمبر 2026",
  title: "الأمسية في لمحة",
  ariaLabel: "برنامج أمسية الاحتفال",
  acts: [
    {
      label: "الفصل الأول",
      name: "الشرارة",
      time: "3:30 – 5:10",
      items: [
        { time: "3:30", title: "حيث تبدأ الصلات", note: "حفل استقبال كوكتيل" },
        { time: "4:30", title: "الشرارة الأولى", note: "رايا أبي راشد · مقدّمة الحفل" },
        { time: "4:45", title: "رؤية تتجاوز الحدود", note: "الكلمة الرئيسية لمصر الخير" },
        { time: "5:00", title: "الإرث وراء النور", note: "فيلم" },
        { time: "5:05", title: "جسور النوايا الحسنة", note: "سعادة السفير تامر المليجي\nالقنصل العام لمصر في نيويورك" },
      ],
    },
    {
      label: "الفصل الثاني",
      name: "قوة العطاء",
      time: "5:10 – 6:20",
      items: [
        { time: "5:10", title: "إرث من العطاء", note: "السيد بشير شوشة" },
        { time: "5:20", title: "فن العطاء", note: "مزاد حي · 4 قطع حصرية + مفاجأة", highlight: true },
        { time: "5:45", title: "لكل نور حكاية", note: "فيلم" },
        { time: "5:50", title: "أصوات تُضيء", note: "" },
        { time: "6:00", title: "لحظة تصنع الفرق", note: "نداء التبرع (Paddle Raise) · التبادل الكبير: أَضِئ مصباحك", highlight: true },
      ],
    },
    {
      label: "الفصل الثالث",
      name: "احتفال مشترك",
      time: "6:20 – 8:00",
      items: [
        { time: "6:20", title: "مائدة الهدف المشترك", note: "العشاء" },
        { time: "6:55", title: "احتفال بالنور المشترك", note: "عرض حي · حمزة نمير", highlight: true },
        { time: "7:40", title: "يستمر النور", note: "حلوى وقهوة وختام" },
      ],
    },
  ],
  footnote: "جميع الأوقات مساءً · 583 بارك أفينيو، نيويورك",
  brandLine: "Every Light Counts",
};
