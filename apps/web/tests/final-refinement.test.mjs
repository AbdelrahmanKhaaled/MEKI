import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const r = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("MEKI final refinement (1 Dec 2026): tax sentence, Arabic name, featured guests, floating particles", () => {
  const g = r("src/content/gala.ts");
  assert.match(g, /TICKET_TAX_NOTE = "USD 250 is tax deductible to the extent permitted by law\."/);
  const s = r("src/components/gala/GalaSections.tsx");
  assert.equal((s.match(/<TicketTaxNote/g) ?? []).length, 3); // hero, attendance, booking panel
  assert.match(r("src/components/booking/OfficialFormHandoff.tsx"), /kind === "ticket" && <TicketTaxNote/);
  assert.match(g, /title: "لكل نور أثر",/);
  assert.doesNotMatch(g + r("src/content/ar.ts"), /كل نور له أثر/);
  for (const f of ["hamza-namira", "beshir-shousha"]) assert.ok(existsSync(new URL(`../public/gala/${f}.jpeg`, import.meta.url)));
  for (const t of ["Hamza Namira", "Live Performance", "Beshir Shousha", "بشير شوشة", "Narrative content creator", "صانع محتوى سردي"]) assert.ok(g.includes(t), t);
  assert.match(s, /data-testid="gala-featured-guests"/);
  const css = r("src/app/globals.css");
  assert.match(css, /\.floating-donate \.fd-bubbles i/);
  assert.match(css, /prefers-reduced-motion: reduce\) \{\s*\/\* Static polished version[^}]*display: none/);
  assert.match(r("src/components/FloatingDonate.tsx"), /className="floating-donate btn btn-gold btn-glow"/);
});

test("Arabic Gala: translated tax note, sponsor level names, green donate glow", () => {
  const g = r("src/content/gala.ts");
  assert.match(g, /TICKET_TAX_NOTE_AR = "250 دولارًا أمريكيًا قابلة للخصم الضريبي بالقدر الذي يسمح به القانون\."/);
  assert.match(g, /taxNote: TICKET_TAX_NOTE_AR/);
  for (const [en, ar] of [["Luminary", "لوميناري"], ["Beacon", "بيكون"], ["Nova", "نوڤا"], ["Aurora", "أورورا"], ["Star", "ستار"], ["Spark", "سبارك"]])
    assert.ok(g.includes(`name: "${en}", nameAr: "${ar}"`), en);
  assert.doesNotMatch(g, /بعد Luminary/);
  assert.match(r("src/app/globals.css"), /\.btn\.btn-outline-light\.btn-glow \{ --glow-rgb: 0 107 85; --glow-rgb-2: 48 160 120;/);
});
