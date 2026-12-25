/*
 * Partner pages (/partners/:id, pages/Partner.jsx) — one entry per technology partner. Their titles
 * and descriptions are in src/seo/routes.js with every other page's.
 *
 * Content rule: nothing here is new. Every sentence and figure is copied word for word from a page
 * the site already has (source noted on each), and the systems come from the catalogue
 * (data/products.js). NEXERA is the authorised distributor and solutions partner; the partners design
 * and manufacture the systems. The FAQ text is built here once, so the visible FAQ and the page's
 * FAQPage structured data are the same words.
 */
import { PRODUCTS, partnerOf } from "./products";

/** The hero's one line, for every partner (the partner-page brief). */
export const PARTNER_LINE = "Available in India through NexEra PowerTech, an authorised distributor and solutions partner.";

export const PARTNER_PAGES = [
  {
    id: "hithium",
    name: "Hithium",
    interest: "ci", // the homepage contact form's "I'm interested in" for this page's Contact Us
    about: {
      copy: [
        // Utility-Scale page, Hithium card
        "Hithium is a specialist energy-storage company focused on battery cells, battery systems and large-scale energy storage.",
        // C&I page, Hithium card
        "Founded in 2019, Hithium focuses specifically on energy-storage batteries and systems, supplying customers in 40+ countries and regions.",
        // Utility-Scale page, Hithium card
        "Its utility portfolio includes the ∞Power 6.25 MWh liquid-cooled system, designed for high-density, long-duration applications.",
      ],
      // Utility-Scale page, Hithium card
      stats: [
        ["56.6 GWh", "energy-storage battery sales (2025)"],
        ["10.1 GWh", "energy-storage system sales (2025)"],
        ["4,700+", "global patents and patent applications"],
        ["40+", "countries and regions"],
      ],
    },
  },
  {
    id: "tcl",
    name: "TCL",
    interest: "ci",
    about: {
      copy: [
        // Residential page, TCL card
        "TCL has built capabilities across the PV value chain and expanded into energy storage, including PV, inverters and energy-storage systems.",
        // C&I page, TCL card
        "TCL's energy-storage portfolio covers residential, C&I and energy-management solutions, including the BlueArk X5 and BlueArk W10.",
      ],
      links: [{ text: "energy-storage portfolio", to: "/blog/tcl-blueark-hithium-bess-solutions-india" }], // words of `copy` shown as links
      // C&I page, TCL card
      stats: [
        ["RMB 354+ billion", "total revenue (2025)"],
        ["160,000+", "employees"],
        ["1.3 billion+", "global users"],
        ["160+", "countries and regions"],
        ["RMB 60+ billion", "R&D investment (last six years)"],
        ["114,597", "patent applications"],
      ],
    },
  },
];

export const getPartnerPage = (id) => PARTNER_PAGES.find((p) => p.id === id);
export const partnerProducts = (id) => PRODUCTS.filter((p) => p.partner === id);

/** "a, b, c and d" */
const listOf = (items) => (items.length > 1 ? `${items.slice(0, -1).join(", ")} and ${items.at(-1)}` : items[0]);

/**
 * "Why buy {Partner} through NEXERA": four points, each line from an existing page — About ("Why
 * Nexera"), Become a Partner ("Design & Technical Support") and Service & Training (After-Sales).
 */
export const PARTNER_WHY = [
  { title: "Authorised access", text: "Authorised TCL and Hithium partner" },
  { title: "Design and sizing support", text: "Not just sales — our engineers work your first sizing and commissioning with you." },
  { title: "Technician training", text: "Technician training centre in Kalaburagi, opening 2027" },
  { title: "After-sales and warranty", text: "Local-first warranty handling — we manage the OEM relationship so your customer relationship stays intact." },
];

/**
 * The page's FAQ, also its FAQPage data. Answers only restate the hero line, the Organization
 * description ("…with design, commissioning, training and after-sales support") and the catalogue's
 * product names.
 */
export function partnerFaq(id) {
  const page = getPartnerPage(id);
  const products = partnerProducts(id);
  const brand = partnerOf(id)?.name ?? page.name;
  return [
    {
      q: `Is ${page.name} available in India, and who supports it?`,
      a: `Yes. ${brand} systems are available in India through NexEra PowerTech, an authorised distributor and solutions partner, with design, commissioning, training and after-sales support.`,
    },
    {
      q: `Which ${page.name} systems does NexEra PowerTech offer?`,
      a: `NexEra PowerTech offers these ${brand} systems: ${listOf(products.map((p) => p.name))}.`,
    },
  ];
}
