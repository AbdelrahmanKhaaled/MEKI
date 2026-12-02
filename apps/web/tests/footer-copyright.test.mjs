// Footer copyright is fixed: the CMS "copyright" site setting must never change it.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { FOOTER_COPYRIGHT, QEEMA_URL, footerCopyrightText } from "../src/content/footer-copyright.ts";

const footer = readFileSync(join(import.meta.dirname, "../src/components/sections/FinalFooter.tsx"), "utf8");

test("exact copyright text in English and Arabic", () => {
  assert.equal(footerCopyrightText("en"), "All rights reserved © 2026 Qeema Tech");
  assert.equal(footerCopyrightText("ar"), "جميع الحقوق محفوظة © 2026 Qeema tech");
  assert.equal(FOOTER_COPYRIGHT.en.name, "Qeema Tech");
  assert.equal(FOOTER_COPYRIGHT.ar.name, "Qeema tech");
  assert.equal(QEEMA_URL, "https://qeematech.net/");
});

test("shared footer renders only the fixed copyright and ignores CMS-supplied f.rights", () => {
  assert.match(footer, /<Copyright locale=\{loc\} \/>/);
  assert.equal((footer.match(/data-testid="footer-copyright"/g) ?? []).length, 1);
  // old CMS value cannot reach the footer: f.rights is no longer read anywhere in the component
  assert.doesNotMatch(footer, /f\.rights/);
  assert.doesNotMatch(footer, /getFullYear/);
  // only the company name is a link
  assert.equal((footer.match(/href=\{QEEMA_URL\}/g) ?? []).length, 1);
  assert.match(footer, /\{c\.before\}\s*<a href=\{QEEMA_URL\}[^>]*>\s*\{c\.name\}\s*<\/a>\s*\{c\.after\}/);
});
