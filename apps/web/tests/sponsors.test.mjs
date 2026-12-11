// Approved sponsors (MEKI, 9 Dec 2026): Al Salem Holding is ONE sponsor with ONE supplied logo, shown on Home and on the Gala page.
// Run: pnpm --filter @meki/web test
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import sharp from "sharp";
import { SPONSORS, SPONSORS_COPY, withApprovedSponsors } from "../src/content/sponsors.ts";
import { GALA_SPONSOR_COPY, GALA_SPONSOR_GROUPS, withoutConfirmedSponsors } from "../src/content/gala-sponsors.ts";
import { galaAr, galaEn } from "../src/content/gala.ts";

const web = join(import.meta.dirname, "..");
const src = (p) => readFileSync(join(web, "src", p), "utf8");
const LOGO = join(web, "public/images/sponsors/alsalem-holding.png");

test("Al Salem Holding is exactly one sponsor entry, named from the logo, with the single supplied asset and no guessed link", () => {
  assert.deepEqual(SPONSORS.map((s) => s.name), ["Al Salem Holding"]);
  const [s] = SPONSORS;
  assert.equal(s.logo.src, "/images/sponsors/alsalem-holding.png");
  assert.equal(s.href, undefined); // no verified website supplied
  // Al Salem has one file only (no white/black/icon variants); the other files in the folder belong to the Gala partner-slide sponsors
  assert.deepEqual(readdirSync(join(web, "public/images/sponsors")).filter((f) => /salem/i.test(f)), ["alsalem-holding.png"]);
  assert.ok(SPONSORS_COPY.en.title && SPONSORS_COPY.ar.title);
});

test("the published logo is byte-identical to the file MEKI supplied (2161×2161 PNG, transparent canvas)", async () => {
  const sha = createHash("sha256").update(readFileSync(LOGO)).digest("hex");
  assert.equal(sha, "b3055deac4c2b36e759f74d949f92ff688c43c0ea3758eb3c412709489542394");
  const m = await sharp(LOGO).metadata();
  assert.deepEqual([m.format, m.width, m.height, m.hasAlpha], ["png", SPONSORS[0].logo.width, SPONSORS[0].logo.height, true]);
});

test("the tile window never cuts the mark: every visible pixel lies inside the centred frame with at least 10% margin", async () => {
  const { logo } = SPONSORS[0];
  const { data, info } = await sharp(LOGO).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let [x0, y0, x1, y1] = [info.width, info.height, -1, -1];
  for (let y = 0; y < info.height; y++)
    for (let x = 0; x < info.width; x++) {
      if (data[(y * info.width + x) * 4 + 3] === 0) continue; // fully transparent canvas
      [x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x), Math.max(y1, y)];
    }
  // object-cover of a square canvas in a frame wider than tall: full width visible, centred band of height width/frame
  assert.ok(logo.frame >= 1);
  const band = info.width / logo.frame;
  const top = (info.height - band) / 2;
  const margin = 0.1 * band;
  assert.ok(x0 >= 0.1 * info.width && x1 <= 0.9 * info.width, `mark x ${x0}–${x1}`);
  assert.ok(y0 >= top + margin && y1 <= top + band - margin, `mark y ${y0}–${y1} outside ${top}–${top + band}`);
});

test("Gala partners: approved sponsor first, CMS partners kept, a same-name CMS entry is never shown twice", () => {
  const cms = [
    { name: "Bokra", image: { src: "https://api.example.org/media/bokra.png", alt: "" } },
    { name: "  al salem   HOLDING ", image: { src: "https://api.example.org/media/dup.png", alt: "" } },
  ];
  const list = withApprovedSponsors(cms);
  assert.deepEqual(list.map((p) => p.name), ["Al Salem Holding", "Bokra"]);
  assert.deepEqual(list[0].image, { src: "/images/sponsors/alsalem-holding.png", alt: "Al Salem Holding", w: 2161, h: 2161 });
  assert.equal(list[0].href, undefined);
  assert.deepEqual(withApprovedSponsors([]).map((p) => p.name), ["Al Salem Holding"]);
});

test("wiring: Home renders the Sponsors band once; Gala's existing Partners list receives the approved sponsors; no filters on the logo", () => {
  const home = src("app/[locale]/page.tsx");
  assert.equal(home.match(/<Sponsors locale=\{locale\} \/>/g)?.length, 1);
  assert.match(src("content/gala-assets.ts"), /partners: withApprovedSponsors\(withoutConfirmedSponsors\(cms\.partners\)\)/);
  assert.match(src("components/gala/GalaSponsors.tsx"), /<SponsorTile key=\{p\.name\}/);
  assert.deepEqual(SPONSORS.map((x) => x.name), ["Al Salem Holding"]); // Home list untouched by the Gala partner-slide change
  const tile = src("components/SponsorTile.tsx");
  assert.match(tile, /alt=\{name\}/);
  // the logo keeps its supplied colours: no CSS filter / recolouring / fading utility on any element of the tile
  for (const cls of tile.match(/className=(\{`[^`]*`\}|"[^"]*")/g) ?? []) assert.doesNotMatch(cls, /filter|grayscale|invert|brightness|contrast|sepia|hue-rotate|saturate|opacity-|mix-blend/, cls);
  assert.doesNotMatch(tile, /style=\{\{[^}]*filter/);
});

test("headings: the logo lists read Sponsors / الرعاة on Home and Gala; other partnership wording is unchanged", () => {
  assert.deepEqual([SPONSORS_COPY.en.eyebrow, SPONSORS_COPY.ar.eyebrow], ["Sponsors", "الرعاة"]);
  assert.deepEqual([galaEn.sponsorship.partners, galaAr.sponsorship.partners], ["Sponsors", "الرعاة"]);
  assert.match(src("components/gala/GalaSections.tsx"), /<GalaSponsorLogos [^>]*title=\{<h3[^>]*>\{s\.partners\}<\/h3>\}/);
  assert.equal(galaEn.sponsorship.packagesTitle, "Six partnership levels");
  assert.equal(galaEn.sponsorship.body, "MEKI welcomes partners who share its commitment to lasting change.");
});

test("Gala partner slide: exact groups and order; Strategic first; no Spring of Dignity, no Platinum/Gold, nothing invented", () => {
  assert.deepEqual(GALA_SPONSOR_GROUPS.map((g) => [g.id, g.sponsors.map((x) => x.id)]), [
    ["strategic", ["khaled-abdullah-foundation", "bayt-el-khebra"]], // MEKI final order (Dec 2026): Khaled first
    ["lead", ["bokra", "giza", "somabay"]],
    ["community", ["waterway"]],
    ["timekeeping", ["waqtun"]],
    ["support", ["azza-fahmy", "mahmoud-el-sirgany"]],
  ]);
  assert.deepEqual(GALA_SPONSOR_COPY.en, { strategic: "Strategic Partners", lead: "Lead Partners", community: "Community Partners", timekeeping: "Official Timekeeping Partner", support: "With the Support Of", other: "Additional Sponsors" });
  assert.equal(Object.keys(GALA_SPONSOR_COPY.ar).length, 6);
  for (const v of Object.values(GALA_SPONSOR_COPY.ar)) assert.match(v, /[؀-ۿ]/);
  const all = JSON.stringify([GALA_SPONSOR_GROUPS, GALA_SPONSOR_COPY]);
  assert.doesNotMatch(all, /spring|dignity|platinum|gold|بلاتين|ذهب/i);
  for (const x of GALA_SPONSOR_GROUPS.flatMap((g) => g.sponsors)) assert.ok(!("href" in x), `${x.id}: no website was supplied`);
});

test("Gala partner slide: every logo file exists with the declared size, transparent, and ids/files are unique", async () => {
  const sponsors = GALA_SPONSOR_GROUPS.flatMap((g) => g.sponsors);
  assert.equal(new Set(sponsors.map((x) => x.id)).size, sponsors.length);
  assert.equal(new Set(sponsors.map((x) => x.src)).size, sponsors.length);
  for (const x of sponsors) {
    const m = await sharp(join(web, "public", x.src)).metadata();
    assert.deepEqual([m.format, m.width, m.height, m.hasAlpha], ["png", x.width, x.height, true], x.id);
    assert.ok(x.name.trim().length > 3);
  }
});

test("Gala unclassified group: Al Salem exactly once, CMS Bokra/Waterway (and any confirmed sponsor, any spelling) never duplicated, other CMS partners kept", () => {
  const img = { src: "https://api.example.org/media/x.png", alt: "" };
  const cms = ["Bokra", " the  WATERWAY ", "Giza Systems", "Soma Bay", "Waqtun", "Khaled Bin Abdullah Foundation", "Beit El Khebra", "Al Salem Holding", "Some New Partner"].map((name) => ({ name, image: img }));
  assert.deepEqual(withApprovedSponsors(withoutConfirmedSponsors(cms)).map((p) => p.name), ["Al Salem Holding", "Some New Partner"]);
  assert.deepEqual(withApprovedSponsors(withoutConfirmedSponsors([])).map((p) => p.name), ["Al Salem Holding"]);
  assert.equal(withApprovedSponsors(withoutConfirmedSponsors([]))[0].frame, 7 / 2); // original logo, same framing as before
});

test("only the Khaled Abdullah logo gets an ivory plate; the artwork file is not altered", () => {
  const all = GALA_SPONSOR_GROUPS.flatMap((g) => g.sponsors);
  assert.deepEqual(all.filter((x) => x.backdrop).map((x) => [x.id, x.backdrop]), [["khaled-abdullah-foundation", "ivory"]]);
  const c = src("components/gala/GalaSponsors.tsx");
  assert.match(c, /s\.backdrop === "ivory" \? "[^"]*bg-limestone/);
  assert.doesNotMatch(c, /filter|invert|brightness|grayscale|mix-blend|object-cover/); // never recoloured or cropped
});
