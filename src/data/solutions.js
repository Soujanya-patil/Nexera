/*
 * The three Solutions pages: their paths (by catalogue application id) and their FAQs.
 *
 * The FAQ text lives here, not in the pages, because two places must show exactly the same words:
 * the visible FAQ on each page and its FAQPage structured data (written at build time by
 * scripts/seo-pages.mjs through src/seo/routes.js). Copy is from the director-approved Solutions
 * content.
 */

import { BatteryCharging, Expand, Moon, Smartphone, Sun, Unplug } from "lucide-react";

/**
 * The benefits under "Why Add Solar Battery Storage to Your Home?" — shown on the Residential page
 * (its single source).
 */
export const RESIDENTIAL_BENEFITS = [
  { icon: Sun, title: "Store the Solar You Generate", text: "Use excess solar energy generated during the day instead of sending it back to the grid." },
  { icon: Moon, title: "Use Solar After Sunset", text: "Store energy during the day and use it during evening and night-time consumption." },
  { icon: BatteryCharging, title: "Backup When You Need It", text: "Home battery backup keeps essential loads such as lights, fans, refrigerators, Wi-Fi and other selected appliances running during power interruptions." },
  { icon: Unplug, title: "Reduce Grid Dependence", text: "Increase your self-consumption and reduce your dependence on grid electricity." },
  { icon: Smartphone, title: "Monitor Your Energy", text: "Smart monitoring gives you visibility of solar generation, battery status, consumption and energy flows." },
  { icon: Expand, title: "Built to Scale", text: "Start with the capacity your home needs today and expand your storage as your energy requirements grow." },
];

/** Solutions page for each catalogue application (data/products.js `applications`). */
export const SOLUTION_PAGES = {
  residential: { path: "/solutions/residential", label: "Residential" },
  ci: { path: "/solutions/commercial-industrial", label: "Commercial & Industrial" },
  utility: { path: "/solutions/utility-scale", label: "Utility-Scale" },
};

/*
 * The Solutions hub (/solutions): its lead paragraph, the three short segment texts and its FAQ. Nothing
 * new: each line restates the site (source beside it). No prices, no warranty years.
 */
// Home h1 ("Battery Energy Storage Systems (BESS) for India's Homes, Businesses and Grids") and Solutions intro
// ("From a single home to a utility-scale plant"); Home FAQ ("an authorised distributor of TCL and Hithium"); About
// ("We supply their systems across India and back each one with local design, commissioning, training and service").
export const HUB_LEAD =
  "NexEra PowerTech supplies battery energy storage systems (BESS) for India's homes, businesses and grids, from a single home to a utility-scale plant. We are an authorised distributor of TCL and Hithium: we supply their systems across India and back each one with local design, commissioning, training and service.";

export const HUB_SEGMENTS = [
  {
    id: "residential",
    title: "BESS for Homes",
    // Residential: "Use excess solar energy generated during the day", "during evening and night-time consumption",
    // "keeps essential loads … running during power interruptions"; "modular stacked battery scales from 8 kWh to 128 kWh".
    text: "Use excess solar energy generated during the day for evening and night-time consumption, and keep essential loads running during power interruptions. The TCL BlueArk X1 is a modular stacked battery that scales from 8 kWh to 128 kWh.",
    cta: "Explore Residential Solutions",
    products: ["tcl-blueark-x1"],
  },
  {
    id: "ci",
    title: "BESS for Businesses",
    // Home, the C&I card ("Peak shaving, solar self-consumption and backup for factories, campuses and commercial
    // sites", "which scales to 1 MWh"); C&I page ("to 1022 kWh liquid-cooled cabinets").
    text: "Peak shaving, solar self-consumption and backup for factories, campuses and commercial sites. Systems range from the 100 kWh TCL BlueArk X5 cabinet, which scales to 1 MWh, to 1022 kWh liquid-cooled cabinets from Hithium.",
    cta: "Explore C&I Solutions",
    products: ["tcl-blueark-x5", "tcl-blueark-w10", "tcl-blueark-x10", "hithium-power-cabinet-1022"],
  },
  {
    id: "utility",
    title: "BESS for Grids",
    // Utility: "project developers, IPPs, EPCs and utilities", "enables renewable power to be stored when generation is
    // high and dispatched when it is needed most"; products.js (4-hour, 0.25P, IP55).
    text: "Containerised systems for project developers, IPPs, EPCs and utilities: renewable power is stored when generation is high and dispatched when it is needed most. The Hithium ∞Power 6.25 MWh is a 4-hour (0.25P) system with IP55 protection.",
    cta: "Explore Utility Solutions",
    products: ["hithium-power-625", "hithium-power-cabinet-1022"],
  },
];

/** The hub's FAQ: every answer 40–60 words. `links` only turn words of an answer into links (FaqList). */
export const HUB_FAQ = [
  {
    q: "What is the difference between home, C&I and utility-scale systems?",
    // The three pages' first answers (below), in short.
    a: "A home battery stores electricity, usually from rooftop solar, so you can use it in the evening, at night or during a power cut. A C&I system serves a commercial or industrial site, for peak shaving, backup power or higher solar usage. A utility-scale system is grid-connected, typically in the MWh range.",
  },
  {
    q: "Which systems does NexEra PowerTech offer for each segment?",
    // The three pages' "Which … does NEXERA offer" answers; Become a Partner FAQ (the 1022 kWh Cabinet at utility scale).
    a: "For homes, the TCL BlueArk X1. For C&I projects, the TCL BlueArk X5, W10 and X10 and the Hithium ∞Power 1022 kWh Cabinet. For utility-scale projects, the Hithium ∞Power 6.25 MWh and the 1022 kWh Cabinet. NexEra PowerTech supplies them all in India as an authorised distributor.",
  },
  {
    q: "What information does NexEra PowerTech need to size a system?",
    // C&I FAQ; Home FAQ ("The sizing covers …").
    a: "For a commercial or industrial site: your monthly electricity bill, sanctioned load, a 15-minute load profile and any existing or planned solar capacity. The sizing covers load analysis, a right-sized configuration and a project single-line diagram, including earthing and neutral layout.",
    links: [{ text: "a 15-minute load profile", to: "/blog/how-bess-is-designed-and-sized" }],
  },
  {
    q: "Can a BESS work with an existing solar or wind plant?",
    // Utility FAQ; Why India needs BESS FAQ ("The method depends on whether the system is AC-coupled or DC-coupled").
    a: "Yes. A BESS can be added to existing or new renewable plants. The method depends on whether the system is AC-coupled or DC-coupled. The right configuration depends on the plant's generation profile, grid connection and operating objective, which NexEra PowerTech assesses at the start of the project.",
    links: [{ text: "AC-coupled or DC-coupled", to: "/blog/dc-coupled-vs-ac-coupled-vs-hybrid-bess" }],
  },
  {
    q: "Who manufactures, installs and supports these systems?",
    // C&I FAQ; Home FAQ ("EPC partners carry out the installation", "We register every system and handle warranty claims …").
    a: "TCL and Hithium design and manufacture the systems. NexEra PowerTech supplies them in India and provides design, commissioning, training and after-sales support. EPC partners carry out the installation. We register every system and handle warranty claims with the manufacturer on your behalf.",
    links: [{ text: "design, commissioning, training and after-sales support", to: "/service-training" }],
  },
];

export const UTILITY_FAQ = [
  {
    q: "What is a utility-scale battery energy storage system?",
    a: "A grid-connected battery system, typically in the MWh range, that stores electricity from renewable plants or the grid and dispatches it when needed: for peak shifting, grid support or round-the-clock renewable power.",
  },
  {
    q: "What is the difference between a 2-hour and a 4-hour BESS?",
    a: "Duration is energy capacity divided by power rating. A 4-hour system can deliver its rated power for about four hours, which suits longer evening peaks and renewable firming.",
  },
  {
    q: "Which utility-scale platforms does NexEra PowerTech offer?",
    a: "NexEra PowerTech offers utility-scale systems from Hithium: the ∞Power 6.25 MWh.",
  },
  {
    q: "Can utility BESS work with an existing solar or wind plant?",
    a: "Yes. Storage can be added to existing or new renewable plants. The right configuration depends on the plant's generation profile, grid connection and operating objective, which NexEra PowerTech assesses at the start of the project.",
  },
  {
    q: "Does NexEra PowerTech manufacture these systems?",
    a: "No. Hithium designs and manufactures the systems. NexEra PowerTech supplies them in India and supports sizing, engineering, commissioning and lifecycle service.",
  },
];

export const CI_FAQ = [
  {
    q: "What is a C&I battery energy storage system?",
    a: "A system of batteries, power conversion and energy management that stores electricity for a commercial or industrial site and releases it when needed, for peak shaving, backup power or higher solar usage.",
  },
  {
    q: "How does peak shaving reduce electricity costs?",
    a: "The battery discharges during your highest-demand periods, lowering the peak drawn from the grid. Where your tariff includes demand charges, this can reduce your bill.",
  },
  {
    q: "What information does NexEra PowerTech need to size a system?",
    a: "Your monthly electricity bill, sanctioned load, a 15-minute load profile and any existing or planned solar capacity.",
  },
  {
    q: "Which brands does NexEra PowerTech offer for C&I projects?",
    a: "TCL (BlueArk X5, W10 and X10) and Hithium (∞Power 1022 kWh Cabinet).",
  },
  {
    q: "Does NexEra PowerTech manufacture these systems?",
    a: "No. TCL and Hithium design and manufacture the systems. NexEra PowerTech supplies them in India and provides design, commissioning, training and after-sales support.",
  },
];

export const RESIDENTIAL_FAQ = [
  {
    q: "What is a home battery storage system?",
    a: "A battery that stores electricity, usually from rooftop solar, so you can use it later: in the evening, at night or during a power cut.",
  },
  {
    q: "Can I use solar power at night?",
    a: "Yes, with a solar battery for your home. Excess solar from the day is stored and used after sunset, so you draw less from the grid.",
  },
  {
    q: "Will home battery backup keep my appliances running during a power cut?",
    a: "A system with backup capability keeps selected essential loads such as lights, fans, refrigerators and Wi-Fi running. How long depends on battery size and connected load, which NexEra PowerTech helps you plan.",
  },
  {
    q: "Is there a government subsidy for rooftop solar?",
    a: "Under PM Surya Ghar: Muft Bijli Yojana, Central Financial Assistance is available for residential rooftop solar, as shown above. Check the National Portal for current rules.",
  },
  {
    q: "Which home battery brands does NexEra PowerTech offer?",
    a: "NexEra PowerTech offers residential energy storage from TCL (BlueArk X1).",
  },
];
