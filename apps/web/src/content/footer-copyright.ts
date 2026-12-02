/** Fixed footer copyright (client-approved). Always shown, regardless of the CMS "copyright" site setting. */
export const QEEMA_URL = "https://qeematech.net/";

export const FOOTER_COPYRIGHT = {
  en: { before: "All rights reserved © 2026 ", name: "Qeema Tech", after: "" },
  ar: { before: "جميع الحقوق محفوظة © 2026 ", name: "Qeema tech", after: "" },
} as const;

export const footerCopyrightText = (locale: string) => {
  const c = FOOTER_COPYRIGHT[locale === "ar" ? "ar" : "en"];
  return c.before + c.name + c.after;
};
