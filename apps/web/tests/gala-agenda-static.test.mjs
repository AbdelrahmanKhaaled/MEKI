// The approved Gala agenda (26 Nov 2026) is frontend-owned: exact content, EN/AR parity, one gold highlight, and NO dependency on the CMS / event API.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { galaAgendaAr, galaAgendaEn } from "../src/content/gala-agenda.ts";

const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

test("English agenda matches the client's agenda graphic exactly (3 acts, 13 items, order, times, notes)", () => {
  const a = galaAgendaEn;
  assert.equal(a.eyebrow.toUpperCase(), "THE INAUGURAL GALA · AN EVENING IN THREE ACTS · 12 DECEMBER 2026");
  assert.equal(a.title, "The Evening in a Glimpse");
  assert.deepEqual(a.acts.map((x) => [x.label, x.name.toUpperCase(), x.time]), [
    ["Act I", "THE SPARK", "3:30 – 5:10"],
    ["Act II", "THE POWER OF GIVING", "5:10 – 6:20"],
    ["Act III", "A SHARED CELEBRATION", "6:20 – 8:00"],
  ]);
  const items = a.acts.flatMap((x) => x.items.map((i) => [i.time, i.title, i.note]));
  assert.deepEqual(items, [
    ["3:30", "Where Connections Begin", "Cocktail reception"],
    ["4:30", "The First Spark", "Raya Abirached · Master of Ceremonies"],
    ["4:45", "A Vision Beyond Borders", "Misr El-Kheir Keynote Speech"],
    ["5:00", "The Legacy Behind the Light", "Film"],
    ["5:05", "Bridges of Goodwill", "H.E. Ambassador Tamer El Miligy\nConsul General of Egypt in New York"],
    ["5:10", "A Legacy of Giving", "Mr. Beshir Shousha"],
    ["5:20", "The Art of Giving", "Live Auction · 4 Exclusive Pieces + A Surprise"],
    ["5:45", "Every Light Has a Story", "Film"],
    ["5:50", "Voices That Illuminate", ""],
    ["6:00", "The Moment to Make It Count", "Paddle Raise · The Great Exchange: Light Your Lamp"],
    ["6:20", "A Table of Shared Purpose", "Dinner"],
    ["6:55", "A Celebration of Shared Light", "Live Performance · Hamza Namira"],
    ["7:40", "The Light Carries On", "Dessert, coffee & closing"],
  ]);
  assert.equal(items.length, 13);
  assert.equal(a.footnote, "All times PM · 583 Park Avenue, New York");
  assert.equal(a.brandLine, "Every Light Counts");
});

test("the three gold highlights are 'The Art of Giving', 'The Moment to Make It Count' and 'A Celebration of Shared Light', in both languages", () => {
  for (const a of [galaAgendaEn, galaAgendaAr]) {
    const hl = a.acts.flatMap((x, ai) => x.items.map((i, ii) => [ai, ii, i.highlight]).filter((r) => r[2]));
    assert.deepEqual(hl, [[1, 1, true], [1, 4, true], [2, 1, true]]);
  }
  assert.deepEqual([[1, 1], [1, 4], [2, 1]].map(([x, y]) => galaAgendaEn.acts[x].items[y].title), ["The Art of Giving", "The Moment to Make It Count", "A Celebration of Shared Light"]);
});

test("Arabic has the same structure and times, Arabic copy, and keeps the proper names/brand", () => {
  const e = galaAgendaEn, a = galaAgendaAr;
  assert.deepEqual(a.acts.map((x) => x.items.map((i) => i.time)), e.acts.map((x) => x.items.map((i) => i.time)));
  assert.deepEqual(a.acts.map((x) => x.time), e.acts.map((x) => x.time));
  assert.equal(a.acts.length, 3);
  for (const act of a.acts) { assert.match(act.label + act.name, /[؀-ۿ]/); for (const i of act.items) assert.match(i.title, /[؀-ۿ]/); }
  assert.match(a.footnote, /مساءً/);
  assert.match(JSON.stringify(a), /رايا أبي راشد/);
  assert.equal(a.brandLine, "Every Light Counts");
});

test("independence: the component reads only the static config, and the page renders it instead of the CMS timeline", () => {
  const c = read("../src/components/gala/GalaAgenda.tsx");
  assert.doesNotMatch(c, /fetch|gala-cms|cms\.|PublicEventPage|@\/lib\/api|galaCmsFrom/);
  assert.match(c, /from "@\/content\/gala-agenda"/);
  const page = read("../src/app/[locale]/events/gala-night/page.tsx");
  assert.match(page, /<GalaAgenda locale=\{locale\} \/>/);
  assert.doesNotMatch(page, /<GalaTimeline/);
  const src = read("../src/content/gala-agenda.ts");
  assert.doesNotMatch(src, /fetch|import .* from "@\/lib/);
});
