import type { Locale } from "@/lib/i18n";

/**
 * Thank You page copy (client design references/client/thank-you-page). ONE generic page for both locales: it is the payment
 * provider's post-payment landing page, so it never claims a specific amount, ticket or order. The English text is the client's
 * original, unchanged; the Arabic is a faithful translation.
 */
export interface ThankYouCopy {
  metaTitle: string;
  metaDescription: string;
  logoAlt: string;
  menu: string;
  menuClose: string;
  language: string;
  languageLabel: string;
  eyebrow: string;
  titleBefore: string;
  titleEm: string;
  titleAfter: string;
  p1: string;
  p2: string;
  receipt: string;
  shareLead: string;
  shareText: string;
  shareButton: string;
  shareTitle: string;
  shareMessage: string;
  shareCopied: string;
  shareFailed: string;
  home: string;
  tagline: string;
  mission: string;
  social: { facebook: string; instagram: string; linkedin: string };
  quickLinks: string;
  links: { about: string; programs: string; involved: string; contact: string };
  copy: string;
  email: string;
}

const en: ThankYouCopy = {
  metaTitle: "Thank You | MEKI · Misr El-Kheir International",
  metaDescription: "Thank you for supporting Misr El-Kheir International.",
  logoAlt: "MEKI · Misr El-Kheir International",
  menu: "Menu",
  menuClose: "Close menu",
  language: "العربية",
  languageLabel: "Switch to Arabic",
  eyebrow: "Your gift has been received",
  titleBefore: "Thank you for ",
  titleEm: "making a difference",
  titleAfter: ".",
  p1: "Your donation to Misr El-Kheir International will help families overcome complex hardships and achieve Social Graduation in terms of economic stability, access to health, education and improved living conditions.",
  p2: "By accepting your donation, we are proud to consider you a part of MEKI’s everlasting change. Please stay connected, informed and help us spread the impact by referring MEKI to your network.",
  receipt: "A receipt has been successfully sent to your email address, and your donation is tax deductible to the extent permitted by law.",
  shareLead: "Spread the impact.",
  shareText: " Share MEKI with a friend, a colleague or a loved one.",
  shareButton: "Share MEKI",
  shareTitle: "MEKI · Misr El-Kheir International",
  shareMessage: "Lasting Change, Built Together.",
  shareCopied: "Link copied.",
  shareFailed: "Sharing is not available here. Please copy the address of the MEKI website instead.",
  home: "Back to home",
  tagline: "Lasting Change, Built Together.",
  mission:
    "We partner with people, communities and institutions worldwide to deliver evidence-based development that lasts, with every contribution transparently accounted for and its impact measured.",
  social: { facebook: "Facebook", instagram: "Instagram", linkedin: "LinkedIn" },
  quickLinks: "QUICK LINKS",
  links: { about: "About Us", programs: "Programs", involved: "Get Involved", contact: "Contact" },
  copy: "© 2026 Misr El-Kheir International · ",
  email: "inquiries@meki-us.org",
};

const ar: ThankYouCopy = {
  metaTitle: "شكرًا لك | MEKI · مصر الخير الدولية",
  metaDescription: "شكرًا لك على دعمك لمؤسسة مصر الخير الدولية.",
  logoAlt: "MEKI · مصر الخير الدولية",
  menu: "القائمة",
  menuClose: "إغلاق القائمة",
  language: "English",
  languageLabel: "التبديل إلى الإنجليزية",
  eyebrow: "تم استلام هديتك",
  titleBefore: "شكرًا لك على ",
  titleEm: "إحداث فرق",
  titleAfter: ".",
  p1: "ستساعد تبرعاتك لمصر الخير الدولية الأسر على تجاوز الصعوبات المعقدة وتحقيق التخرّج الاجتماعي، من حيث الاستقرار الاقتصادي، والحصول على الرعاية الصحية والتعليم، وتحسين الظروف المعيشية.",
  p2: "بقبولنا تبرعك، يشرّفنا أن نعدّك جزءًا من التغيير الدائم الذي تصنعه MEKI. نرجو أن تبقى على تواصل واطلاع، وأن تساعدنا على نشر الأثر بالتعريف بـ MEKI بين المحيطين بك.",
  receipt: "تم إرسال إيصال إلى بريدك الإلكتروني بنجاح، ويُعدّ تبرعك معفى من الضرائب بالقدر الذي يسمح به القانون.",
  shareLead: "انشر الأثر.",
  shareText: " شارك MEKI مع صديق أو زميل أو عزيز عليك.",
  shareButton: "شارك MEKI",
  shareTitle: "MEKI · مصر الخير الدولية",
  shareMessage: "تغيير دائم، نبنيه معًا.",
  shareCopied: "تم نسخ الرابط.",
  shareFailed: "المشاركة غير متاحة هنا. يُرجى نسخ عنوان موقع MEKI بدلًا من ذلك.",
  home: "العودة إلى الرئيسية",
  tagline: "تغيير دائم، نبنيه معًا.",
  mission: "نتشارك مع الأفراد والمجتمعات والمؤسسات حول العالم لتحقيق تنمية قائمة على الأدلة تدوم، مع محاسبة شفافة لكل مساهمة وقياس لأثرها.",
  social: { facebook: "فيسبوك", instagram: "إنستغرام", linkedin: "لينكدإن" },
  quickLinks: "روابط سريعة",
  links: { about: "من نحن", programs: "البرامج", involved: "شارك معنا", contact: "تواصل معنا" },
  copy: "© 2026 مصر الخير الدولية · ",
  email: "inquiries@meki-us.org",
};

export const getThankYou = (locale: Locale): ThankYouCopy => (locale === "ar" ? ar : en);

/** Public MEKI social profiles taken from the client's design (identical to the site footer's verified links). */
export const THANK_YOU_SOCIAL = {
  facebook: "https://www.facebook.com/meki.Intr/",
  instagram: "https://www.instagram.com/meki.intr/",
  linkedin: "https://www.linkedin.com/company/misr-el-kheir-international/",
} as const;
