// Checks the built pages for the changed routes: one title/description/canonical/h1, JSON-LD parses,
// FAQ JSON-LD text appears word for word in the visible page, keyword phrases present.
import fs from "node:fs";
import { LEGAL_PATHS, LEGAL_REVIEW, REVIEW_ROBOTS } from "../../src/lib/legal.js";
const dist = process.argv[2];
const file = (p) => `${dist}/${p === "/" ? "index" : p.slice(1)}.html`;
const decode = (s) => s.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ");
const visible = (html) => decode(html.replace(/<head>[\s\S]*?<\/head>/, "").replace(/<script[\s\S]*?<\/script>/g, "").replace(/<!--[\s\S]*?-->/g, "").replace(/<\/?a\b[^>]*>/g, "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ");
const KW = {
  "/solutions/residential": ["solar battery for home", "Home battery backup"],
  "/solutions/commercial-industrial": ["commercial battery storage system", "Peak Shaving"],
  "/solutions/utility-scale": ["containerised battery storage", "BESS container"],
  "/become-a-partner": ["Become a BESS Distributor", "lithium battery distributorship", "Build More. Store Smarter."],
  "/locations/bengaluru": ["battery energy storage systems", "authorised distributor", "commercial and industrial", "solar battery"],
  "/service-training": ["BESS installation", "BESS commissioning", "BESS technician training", "Where can EPC technicians get hands-on BESS training in South India?"],
};
// Every listed product page: its intro line, both new headings and the support section.
const PRODUCT_PAGES = ["tcl-blueark-x1", "tcl-blueark-x5", "tcl-blueark-w10", "tcl-blueark-x10", "hithium-power-cabinet-1022", "hithium-power-625"].map((id) => `/products/${id}`);
for (const p of PRODUCT_PAGES) KW[p] = ["available in India through NexEra PowerTech, an authorised", "Who it’s for", "Typical applications", "NexEra PowerTech support in India", "What Is a BESS?"];
let bad = 0;
for (const p of ["/", "/solutions", "/solutions/commercial-industrial", "/solutions/residential", "/solutions/utility-scale", "/products", "/become-a-partner", "/service-training", "/where-we-operate", "/resources", "/locations/bengaluru", "/contact", ...(LEGAL_REVIEW ? [] : LEGAL_PATHS), ...PRODUCT_PAGES]) {
  const h = fs.readFileSync(file(p), "utf8");
  const count = (re) => (h.match(re) || []).length;
  const title = decode(h.match(/<title>([^<]*)<\/title>/)[1]);
  const desc = decode(h.match(/<meta name="description" content="([^"]*)"/)[1]);
  const canon = h.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
  const ogt = decode(h.match(/<meta property="og:title" content="([^"]*)"/)?.[1] ?? "");
  const ogd = decode(h.match(/<meta property="og:description" content="([^"]*)"/)?.[1] ?? "");
  const ld = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const want = "https://nexerapower.com" + (p === "/" ? "/" : p);
  const vis = visible(h);
  const faq = ld.flatMap((g) => g["@graph"]).find((n) => n["@type"] === "FAQPage");
  const faqMiss = faq ? faq.mainEntity.flatMap((q) => [q.name, q.acceptedAnswer.text]).filter((t) => !vis.includes(t)) : [];
  const h1 = count(/<h1[\s>]/g);
  const kwMiss = (KW[p] || []).filter((k) => !vis.includes(k));
  const h3peak = p === "/solutions/commercial-industrial" ? /<h3[^>]*>Peak Shaving<\/h3>/.test(h) : true;
  const ok = count(/<title>/g) === 1 && count(/<meta name="description"/g) === 1 && count(/rel="canonical"/g) === 1 && canon === want && ld.length === 1 && h1 === 1 && ogt === title && ogd === desc && !faqMiss.length && !kwMiss.length && h3peak;
  if (!ok) bad++;
  console.log(`${ok ? "OK  " : "BAD "} ${p.padEnd(34)} h1=${h1} ld=${ld.length} canon=${canon === want} og=${ogt === title && ogd === desc} faq=${faq ? faq.mainEntity.length + " (all visible: " + !faqMiss.length + ")" : "-"}${kwMiss.length ? " MISSING " + kwMiss.join(" | ") : ""}${h3peak ? "" : " no Peak Shaving h3"}`);
  if (faqMiss.length) console.log("   not visible:", faqMiss.map((t) => t.slice(0, 80)));
}
// The legal pages while in review (src/lib/legal.js): one title, description and h1; robots "noindex,
// nofollow"; no canonical and no structured data (the indexable checks above apply once approved).
if (LEGAL_REVIEW)
  for (const p of LEGAL_PATHS) {
    const h = fs.readFileSync(file(p), "utf8");
    const count = (re) => (h.match(re) || []).length;
    const robots = [...h.matchAll(/<meta name="robots" content="([^"]*)"/g)].map((m) => m[1]);
    const ok = count(/<title>/g) === 1 && count(/<meta name="description"/g) === 1 && count(/<h1[\s>]/g) === 1 && robots.length === 1 && robots[0] === REVIEW_ROBOTS && !count(/rel="canonical"/g) && !count(/application\/ld\+json/g);
    if (!ok) bad++;
    console.log(`${ok ? "OK  " : "BAD "} ${p.padEnd(34)} in review: robots ${JSON.stringify(robots)}, no canonical or JSON-LD`);
  }
// Visible breadcrumbs (every built page that has one) say what the page's BreadcrumbList says, in order.
const pages = [];
(function walk(d) {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = `${d}/${f.name}`;
    if (f.isDirectory()) walk(p);
    else if (f.name.endsWith(".html") && f.name !== "404.html") pages.push(p);
  }
})(dist);
let crumbs = 0;
for (const f of pages) {
  const h = fs.readFileSync(f, "utf8");
  const nav = h.match(/<nav[^>]*aria-label="Breadcrumb"[^>]*>([\s\S]*?)<\/nav>/);
  // A noindex page (a product kept off the catalogue) has no structured data by design.
  if (!nav || /<meta name="robots" content="noindex/.test(h)) continue;
  crumbs++;
  const seen = [...nav[1].matchAll(/<li(?![^>]*aria-hidden)[^>]*>([\s\S]*?)<\/li>/g)].map((m) => decode(m[1].replace(/<[^>]+>/g, "")).trim());
  const ld = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1])["@graph"]);
  const list = ld.find((n) => n["@type"] === "BreadcrumbList");
  const named = list ? list.itemListElement.map((i) => i.name) : null;
  const ok = !!named && JSON.stringify(seen) === JSON.stringify(named);
  if (!ok) {
    bad++;
    console.log(`BAD  breadcrumbs ${f.slice(dist.length)}: visible ${JSON.stringify(seen)} vs data ${JSON.stringify(named)}`);
  }
}
console.log(`${bad ? "BAD " : "OK  "} visible breadcrumbs on ${crumbs} pages match their BreadcrumbList`);
// No Product, Offer, Review or rating data on any page (the site shows no prices or reviews: Google would
// report the product data as incomplete); every product page keeps Organization, BreadcrumbList and FAQPage.
{
  const types = (f) => [...fs.readFileSync(f, "utf8").matchAll(/"@type":\s*(\[[^\]]*\]|"[A-Za-z]+")/g)].flatMap((m) => m[1].match(/[A-Za-z]+/g));
  const wrong = pages.filter((f) => types(f).some((t) => /^(Product|Offer|AggregateOffer|Review|AggregateRating)$/.test(t)));
  const missing = PRODUCT_PAGES.filter((p) => !["Organization", "BreadcrumbList", "FAQPage"].every((t) => types(file(p)).includes(t)));
  const ok = !wrong.length && !missing.length;
  if (!ok) bad++;
  console.log(`${ok ? "OK  " : "BAD "} no Product/Offer/Review data on ${pages.length} pages; Organization, BreadcrumbList and FAQPage on all ${PRODUCT_PAGES.length} product pages ${ok ? "" : JSON.stringify({ wrong, missing })}`);
}
// /llms.txt: every link is a sitemap page, all the main pages are there, no prices or warranty years.
{
  const t = fs.readFileSync(`${dist}/llms.txt`, "utf8");
  const sitemap = [...fs.readFileSync(`${dist}/sitemap.xml`, "utf8").matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]);
  const links = [...t.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]);
  const broken = links.filter((u) => !sitemap.includes(u));
  const want = ["", "solutions", "products", "become-a-partner", "blog", "contact"].map((p) => `https://nexerapower.com/${p}`);
  const missing = want.filter((u) => !links.includes(u));
  const money = t.match(/₹|\bRs\.?\s?\d|\bINR\b|\d+[- ]year (?:limited )?warranty|warranty (?:of|for) \d/i);
  const ok = !broken.length && !missing.length && !money && /^# NexEra PowerTech Private Limited\n\n> /.test(t);
  if (!ok) bad++;
  console.log(`${ok ? "OK  " : "BAD "} llms.txt: ${links.length} links, all in the sitemap; no prices or warranty years ${ok ? "" : JSON.stringify({ broken, missing, money })}`);
}
process.exit(bad ? 1 : 0);
