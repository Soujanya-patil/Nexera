/*
 * Post-build: fails if a name that must not appear on the site is anywhere in dist/ — any file, any
 * case. Midea is not a NEXERA partner: its page was removed, and nothing may name it. CLOU is no
 * longer presented either: its partner and product pages were removed (whole word only: "cloud" is fine).
 * Nor is Hithium's ∞BLOCK 261 kWh C&I all-in-one: its name nowhere, its slug only in the redirects;
 * the same for Hithium's ∞Power 5.016 MWh (removed 2026-11-26).
 * The Hithium ∞Power 6.25 MWh is a 4-hour (0.25P) system only (director's copy, 2026-12-01): no sentence,
 * table row, title, description or structured data may give it, or Hithium, a 2-hour / 0.5P configuration.
 * And the structured data's address is the head office (WeWork Galaxy): the old address, now the
 * branch office (shown on the pages, data/business), must never be in a JSON-LD PostalAddress.
 *
 * TEXT ONLY: it cannot read words drawn inside pictures. public/og-default.jpg went on naming CLOU after the
 * name was removed everywhere else, and this check passed. Look at every share image (public/og-default.jpg,
 * public/og/*.jpg) by eye whenever a partner, product or the brand name changes (tests/README.md, Notes).
 *
 * The one allowed form is each name's old URL paths, which only the redirects use (the 301s in
 * .htaccess and the in-app redirects to /products), so old links keep working. Every file is read
 * byte for byte (latin1), so text inside scripts, styles, JSON-LD, the sitemap and .htaccess is all
 * checked.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
// CLOU is no longer presented either (the whole word, so "cloud" is fine): its old partner and
// product paths stay only in the redirects (/partners/clou, /products/clou-aqua-e261, /products/clou-aqua-c25s).
const TERMS = [
  { name: "Midea", term: /midea/gi, allowed: /partners\/midea/gi, find: /(?<!partners\/)midea/i, paths: "/partners/midea" },
  { name: "CLOU", term: /\bclou\b/gi, allowed: /(?:partners|products)\/clou\b/gi, find: /(?<!(?:partners|products)\/)\bclou\b/i, paths: "/partners/clou and /products/clou-aqua-*" },
  // Hithium's ∞BLOCK 261 kWh C&I all-in-one is no longer offered: neither its name (the "∞" as UTF-8 read
  // as latin1, as ∞ or as an HTML entity) nor its slug may appear. The slug is allowed only in the
  // redirects (.htaccess and the app's route table in a script), never in a page or the sitemap
  // (`pages: false`), where the JSON-LD also lives. "261 kWh" alone is fine (the TCL BlueArk W10 uses it).
  { name: "∞BLOCK", term: /(?:â\u0088\u009e|\\u221e|&#8734;|&#x221e;|&infin;)\s*block/gi, allowed: /(?!)/g, find: /(?:â\u0088\u009e|\\u221e|&#8734;|&#x221e;|&infin;)\s*block/i },
  { name: "hithium-block-261", term: /hithium-block-261/gi, allowed: /products\/hithium-block-261/gi, find: /hithium-block-261/i, paths: "/products/hithium-block-261", pages: false },
  // Hithium's ∞Power 5.016 MWh was removed from the site (2026-11-26): neither its name ("5.016", any
  // spacing) nor its slug may appear. The slug is allowed only in the redirects (.htaccess and the app's
  // route table in a script), never in a page or the sitemap (`pages: false`).
  { name: "5.016 MWh", term: /5\.016/g, allowed: /(?!)/g, find: /5\.016/ },
  { name: "hithium-power-5016", term: /hithium-power-5016/gi, allowed: /products\/hithium-power-5016/gi, find: /hithium-power-5016/i, paths: "/products/hithium-power-5016", pages: false },
];
/** A built page or the sitemap: where an otherwise allowed old path still counts for `pages: false` terms. */
const isPage = (file) => /\.(?:html|xml)$/i.test(file);

const files = [];
(function walk(d) {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name);
    if (f.isDirectory()) walk(p);
    else files.push(p);
  }
})(dist);

const hits = [];
const allowed = Object.fromEntries(TERMS.map((t) => [t.name, 0]));
for (const file of files) {
  const s = fs.readFileSync(file, "latin1");
  for (const { name, term, allowed: ok, find, pages } of TERMS) {
    const all = s.match(term)?.length ?? 0;
    if (!all) continue;
    const fine = pages === false && isPage(file) ? 0 : (s.match(ok)?.length ?? 0);
    allowed[name] += fine;
    if (all > fine) {
      const i = s.search(find);
      hits.push(`${name} — ${path.relative(dist, file).replaceAll("\\", "/")}: ${all - fine}× — …${s.slice(Math.max(0, i - 50), i + 40).replace(/\s+/g, " ")}…`);
    }
  }
}

// JSON-LD: every PostalAddress on every page. The Organization's (and any other node's) is the head office;
// the branch office's words (Vijayanagar, Hampi Nagar…) are allowed only inside the branch node (its @id ends
// "#branch-vijayanagar", since 2026-11-27), and that node's address must be the branch, never the head office.
const OLD_ADDRESS = /vijayanagar|chowdappa|hampi\s*nagar|(?<!\d)560104(?!\d)/i;
const BRANCH_ID = /#branch-vijayanagar$/;
let addresses = 0;
let branches = 0;
for (const file of files.filter((f) => f.endsWith(".html"))) {
  const html = fs.readFileSync(file, "utf8");
  const rel = path.relative(dist, file).replaceAll("\\", "/");
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    (function walk(node, inBranch) {
      if (!node || typeof node !== "object") return;
      const here = inBranch || (typeof node["@id"] === "string" && BRANCH_ID.test(node["@id"]));
      if (node["@type"] === "PostalAddress") {
        addresses++;
        const text = Object.values(node).filter((v) => typeof v === "string").join(" ");
        if (here) {
          branches++;
          if (!/(?<!\d)560104(?!\d)/.test(text)) hits.push(`branch node's address is not the branch office — ${rel}: "${text}"`);
        } else if (OLD_ADDRESS.test(text)) hits.push(`branch office address outside the branch node — ${rel}: "${text}"`);
      }
      Object.values(node).forEach((v) => walk(v, here));
    })(JSON.parse(json), false);
  }
}

// The Hithium ∞Power 6.25 MWh: 4-hour (0.25P) only. The combined forms are banned in every text file; in pages
// (block by block: a table row is one block), in strings of scripts and in llms.txt, no sentence may have both
// Hithium / 6.25 MWh and a 2-hour duration; its own page may not have one at all. Fine: the generic FAQ "a 2-hour
// and a 4-hour BESS" and other products' figures (TCL BlueArk X5 "2 h to 8 h", W10 0.5P).
const BOTH = /8P416S|\b2\s?h\s*(?:\||or|and|\/)\s*4\s?h\b|\b(?:2|two)[- ]hours?(?:\s*\(0\.5P\))?,?\s*(?:or|and|&|\/)\s*(?:an?\s+)?(?:4|four)[- ]hours?\b(?! BESS)|2\s?h configuration/i;
const TWO_HOUR = /\b(?:2|two)[\s-]*(?:h|hrs?|hours?)\b(?!\s*to\s*8)|\b0\.5P\b/i;
const HITHIUM_625 = /hithium|6\.25\s*MWh|6,?250\s*kWh/i;
const decode = (s) => s.replace(/&nbsp;|&#160;|\\u00a0| /gi, " ").replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/\\u221e/gi, "∞");
const sentences = (s) => decode(s).split(/[.;!?](?=\s|$)|\n/);
let blocks = 0;
for (const file of files.filter((f) => /\.(?:html|js|txt|json|xml)$/i.test(f))) {
  const rel = path.relative(dist, file).replaceAll("\\", "/");
  const raw = fs.readFileSync(file, "utf8");
  const bad = (why, s) => hits.push(`Hithium 6.25 MWh is 4-hour only (${why}) — ${rel}: "${s.replace(/\s+/g, " ").trim().slice(0, 160)}"`);
  const m = decode(raw).match(BOTH);
  if (m) bad("2-hour / 4-hour wording", decode(raw).slice(Math.max(0, m.index - 60), m.index + 60));
  let parts;
  if (file.endsWith(".html")) {
    const meta = [...raw.matchAll(/<title>([^<]*)|<meta[^>]+content="([^"]*)"/g)].map((x) => x[1] ?? x[2]);
    const ld = [];
    for (const [, json] of raw.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))
      (function walk(v) {
        if (typeof v === "string") ld.push(v);
        else if (v && typeof v === "object") Object.values(v).forEach(walk);
      })(JSON.parse(json));
    const text = raw
      .replace(/<(script|style)\b[\s\S]*?<\/\1>/g, " ")
      .replace(/<\/?(?:td|th)\b[^>]*>/g, " ") // a table row stays one block
      .replace(/<\/?(?:p|li|ul|ol|div|section|article|tr|table|h[1-6]|dt|dd|dl|summary|details|figcaption|header|footer|nav|main|button|br)\b[^>]*>/g, "\n")
      .replace(/<[^>]+>/g, "");
    parts = [...meta, ...ld, ...text.split("\n")];
    if (/(?:^|\/)products\/hithium-power-625\.html$/.test(rel)) parts.filter((p) => TWO_HOUR.test(decode(p))).forEach((p) => bad("its own page", p));
  } else parts = file.endsWith(".js") ? raw.split(/["'`]/) : raw.split("\n");
  for (const p of parts)
    for (const s of sentences(p)) {
      blocks++;
      if (HITHIUM_625.test(s) && TWO_HOUR.test(s)) bad("a 2-hour duration beside it", s);
    }
}

if (hits.length) {
  console.error(`check-dist-terms: a removed name in dist/, a 2-hour Hithium 6.25 MWh, or the old address in the structured data (${hits.length}):`);
  for (const h of hits) console.error("  " + h);
  process.exit(1);
}
console.log(
  `check-dist-terms: ${files.length} files in dist/, no removed names (only the old redirect paths: ${TERMS.filter((t) => t.paths).map((t) => `${t.paths} ${allowed[t.name]}×`).join(", ")}); ${addresses} JSON-LD addresses: ${addresses - branches} the head office, ${branches} the branch office (in its own node); Hithium 6.25 MWh 4-hour only (${blocks} sentences read)`
);
