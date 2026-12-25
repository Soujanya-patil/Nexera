import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Check, ChevronDown, GraduationCap, ImageIcon, Mail, MapPin, Pause, Phone, Play, Plus } from "lucide-react";
import CountUp from "../components/CountUp";
import Crumbs from "../components/Crumbs";
import LinkedText from "../components/LinkedText";
import MagneticButton from "../components/ui/MagneticButton";
import { ArrowUnderline } from "../components/solutions/Interactive";
import { ADDRESS, BRANCH_ADDRESS, EMAIL, PHONE, phoneHref } from "../data/business";
import { DIRECTIONS_HREF } from "../data/locations";
import tclLogo from "../assets/partners/tcl-logo.webp?no-inline";
import hithiumLogo from "../assets/partners/hithium-logo.webp?no-inline";
import { useIntro } from "../lib/intro";
import { useParallax } from "../lib/parallax";
import { useScrollReveal } from "../lib/scrollReveal";
import { scrollToId } from "../lib/scrollTo";
import { useMediaQuery, useScrollSteps } from "../lib/scrollSteps";
import { DUR, RISE, STAGGER } from "../lib/tokens";

/*
 * /about — dark, cinematic, editorial: full-screen hero → introduction and figures → vision and goals (tabs) →
 * what we do → technology partners → support journey (progress line) → leadership → where we are → closing
 * visual. Facts and wording are the site's own (the director's "About Section", the partner pages, products.js);
 * the headlines, the hero text and the five journey lines are the redesign brief's. NexEra PowerTech is an
 * authorised distributor of TCL and Hithium, never the manufacturer. Motion: the hero's entrance, the site's one
 * scroll reveal (data-sr), a slow background drift and the journey's progress line; all off under
 * prefers-reduced-motion (everything simply shown).
 */

// The hero's three chips (unchanged).
const CHIPS = ["BESS solutions across India", "Residential, C&I and utility-scale", "Design, commissioning and after-sales support"];

const GOALS = [
  "Build an all-India network of trained distributors and EPC partners.",
  "Keep stock and spares in India so customers get fast delivery, not 60 to 90 day waits.",
  "Make every partner able to design, install and service storage systems with confidence.",
];

const SERVICES = [
  {
    title: "System sizing, commissioning and technical assistance",
    text: "Load analysis, right-sized configurations, and a project single-line diagram, including earthing and neutral layout. We commission your system, or supervise your team.",
    links: [{ text: "Load analysis, right-sized configurations", to: "/blog/how-bess-is-designed-and-sized" }],
    image: "w10-six-views",
    alt: "TCL BlueArk W10 drawn from six sides: front, back, both sides, top and bottom",
  },
  {
    title: "Training and enablement",
    text: "The NexEra PowerTech Training Academy is a dedicated hands-on training centre for commercial and industrial battery storage, opening in Kalaburagi in 2027.",
    links: [{ text: "NexEra PowerTech Training Academy", to: "/service-training#training" }],
    image: "w10-doors-open",
    alt: "TCL BlueArk W10 with its doors open, showing the battery modules",
  },
  {
    title: "End-to-end support",
    text: "We register every system and handle claims with the manufacturer on your behalf. Parts are available locally to help keep downtime short.",
    links: [{ text: "handle claims with the manufacturer", to: "/service-training" }],
    image: "x1-angle",
    alt: "TCL BlueArk X1 home battery stack",
  },
];

// The line-up's three products (left to right, checked against nexera-reference/tcl/official-renders/README.md and
// each datasheet's own product image): where each stands in the image (%, for its hotspot), where its card opens on
// desktop, and 2–3 facts from its datasheet (as in data/products.js).
const LINEUP = [
  {
    id: "tcl-blueark-x1",
    name: "TCL BlueArk X1",
    spot: { left: "14%", top: "46%" },
    card: { left: "20%", top: "28%" },
    facts: ["8–128 kWh modular battery stack", "Hybrid inverter: 3–8 kW single phase, 5–15 kW three phase", "LFP battery cells"],
  },
  {
    id: "tcl-blueark-x5",
    name: "TCL BlueArk X5",
    spot: { left: "42%", top: "40%" },
    card: { left: "48%", top: "22%" },
    facts: ["50 kW rated power, 100 kWh capacity", "PV input up to 100 kWp", "IP55 battery protection"],
  },
  {
    id: "tcl-blueark-w10",
    name: "TCL BlueArk W10",
    spot: { left: "84%", top: "32%" },
    card: { right: "20%", top: "14%" },
    facts: ["125 kW power, 261 kWh capacity", "Liquid cooling", "Expandable to about 6.3 MWh"],
  },
];

/**
 * The line-up with a "+" on each product. Hover (a mouse), focus or a tap opens that product's card: its name,
 * facts and a link to its page; one card at a time. Esc closes it (focus goes back to its "+"). Desktop: the card
 * floats beside the product, inside the image; phones and tablets: it opens under the image, full width.
 */
function LineupSpots() {
  const [open, setOpen] = useState(null);
  // The "+" buttons and cards are set up only when the line-up comes within about 600 px of the screen.
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el || !("IntersectionObserver" in window)) return setNear(true);
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setNear(true), io.disconnect()), { rootMargin: "600px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const box = useRef(null);
  const buttons = useRef({});
  const links = useRef({});
  const focused = useRef({ id: null, t: 0 });
  const base = useId();
  // A tap focuses the "+" (which opens its card) and then clicks it: that click must not close it again.
  const openOnFocus = (id) => {
    focused.current = { id, t: performance.now() };
    setOpen(id);
  };
  // Keyboard order: "+" → its card's link → the next "+" (the cards sit after the image in the page).
  const tabFromButton = (e, i) => {
    const p = LINEUP[i];
    if (e.key !== "Tab" || e.shiftKey || open !== p.id) return;
    e.preventDefault();
    links.current[p.id]?.focus();
  };
  const tabFromLink = (e, i) => {
    if (e.key !== "Tab") return;
    const target = e.shiftKey ? buttons.current[LINEUP[i].id] : buttons.current[LINEUP[i + 1]?.id];
    if (!target) return;
    e.preventDefault();
    target.focus();
  };
  const toggle = (id) => {
    const justOpened = focused.current.id === id && performance.now() - focused.current.t < 500;
    setOpen((cur) => (cur === id && !justOpened ? null : id));
  };
  const close = (focusBack) => {
    if (focusBack && open) buttons.current[open]?.focus();
    setOpen(null);
  };
  return (
    <div
      ref={box}
      className="relative"
      onPointerLeave={(e) => e.pointerType === "mouse" && setOpen(null)}
      onKeyDown={(e) => e.key === "Escape" && open && (e.stopPropagation(), close(true))}
      onBlur={(e) => !box.current?.contains(e.relatedTarget) && setOpen(null)}
    >
      {/* The image and its "+" buttons: the buttons are placed in % of the image alone. */}
      <div className="relative">
        <Picture name="tcl-lineup" sizes="(min-width: 1024px) 880px, 92vw" alt="TCL BlueArk X1 home battery stack, X5 and W10 commercial and industrial cabinets, side by side at true relative scale" className="block h-auto w-full" />
        {near && LINEUP.map((p, i) => {
          const on = open === p.id;
          const id = `${base}-${p.id}`;
          return (
              <button
                key={p.id}
                ref={(el) => (buttons.current[p.id] = el)}
                type="button"
                aria-expanded={on}
                aria-controls={id}
                aria-label={`${p.name}: key facts`}
                onClick={() => toggle(p.id)}
                onFocus={() => openOnFocus(p.id)}
                onKeyDown={(e) => tabFromButton(e, i)}
                onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(p.id)}
                className={`about-spot absolute z-10 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/70 bg-deep-grid/70 text-white shadow-[0_6px_20px_rgb(0_0_0/0.35)] backdrop-blur-sm transition-[background-color,color] duration-fast hover:bg-accent hover:text-on-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${on ? "bg-accent text-on-accent" : ""}`}
                style={p.spot}
              >
                <Plus aria-hidden="true" className={`h-5 w-5 transition-transform duration-base ${on ? "rotate-45" : ""}`} strokeWidth={2.4} />
              </button>
          );
        })}
      </div>
      {/* The cards: beside the product on desktop (in % of the box), under the image on phones and tablets. */}
      {near && LINEUP.map((p, i) => {
        const on = open === p.id;
        const id = `${base}-${p.id}`;
        return (
        <div
          key={p.id}
          id={id}
          role="group"
          aria-label={p.name}
          hidden={!on}
          className="mt-4 rounded-2xl border border-white/20 bg-deep-grid/80 p-5 text-left text-white shadow-[0_18px_48px_rgb(0_0_0/0.45)] backdrop-blur-md lg:absolute lg:z-20 lg:mt-0 lg:w-[17rem]"
          style={{ ...p.card }}
        >
          <p className="text-h4 font-semibold">{p.name}</p>
          <ul className="mt-3 space-y-1.5">
            {p.facts.map((f) => (
              <li key={f} className="flex gap-2 text-small text-paper/90">
                <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-accent" strokeWidth={2.4} />
                {f}
              </li>
            ))}
          </ul>
          <Link ref={(el) => (links.current[p.id] = el)} to={`/products/${p.id}`} onKeyDown={(e) => tabFromLink(e, i)} className={`${LINK} mt-2`}>
            <ArrowUnderline>
              View product<span className="sr-only">: {p.name}</span>
            </ArrowUnderline>
          </Link>
        </div>
        );
      })}
    </div>
  );
}

const PARTNERS = [
  {
    id: "tcl",
    name: "TCL",
    logo: tclLogo,
    logoSize: [86, 31],
    logoClass: "h-7",
    // C&I page, TCL card.
    copy: "TCL's energy-storage portfolio covers residential, C&I and energy-management solutions, including the BlueArk X5 and BlueArk W10.",
    image: "w10-three-quarter",
    alt: "TCL BlueArk W10 cabinet at a three-quarter angle",
  },
  {
    id: "hithium",
    name: "Hithium",
    logo: hithiumLogo,
    logoSize: [355, 89],
    logoClass: "h-8",
    // Utility-scale page, Hithium card.
    copy: "Hithium is a specialist energy-storage company focused on battery cells, battery systems and large-scale energy storage.",
    image: "hithium-front",
    alt: "Hithium ∞Power battery energy storage container, front view",
    black: true,
  },
];

const JOURNEY = [
  { title: "Understand", text: "Identify the customer’s energy needs." },
  { title: "Recommend", text: "System sizing and solution selection." },
  { title: "Commission", text: "Assist with commissioning and implementation." },
  { title: "Enable", text: "Technician training." },
  { title: "Support", text: "Ongoing after-sales technical assistance." },
];

// Names, initials and roles only (no photos), in the order given.
const LEADERS = [
  { name: "Ankit Jain", initials: "AJ", role: "Co-founder" },
  { name: "Narendra", initials: "N", role: "Co-founder" },
  { name: "Siddhant S Patil", initials: "SP", role: "Co-founder" },
];

/*
 * Images, none used on another page: TCL's own renders (nexera-reference/tcl/official-renders, trimmed, never
 * enlarged) and Hithium's brochure picture 085 (unedited, its own black ground). [width, height] of each master.
 */
const IMAGES = {
  "tcl-lineup": [2030, 1300, [640, 960, 1280, 1600]],
  "w10-doors-open": [1347, 1559, [320, 640, 960]],
  "w10-three-quarter": [1284, 2245, [320, 640, 960]],
  "x1-angle": [1103, 1405, [320, 640, 960]],
  "x5-from-above": [1417, 2516, [320, 640, 960]],
  "w10-six-views": [2676, 2635, [320, 640]],
  "hithium-front": [700, 352, [350, 700]],
};
const files = import.meta.glob(["../assets/about/*.avif", "../assets/about/*.webp"], { eager: true, query: "?url", import: "default" });
const fileOf = (name, w, ext) => files[`../assets/about/${name}-${w}.${ext}`];
const setOf = (name, widths, ext) => widths.map((w) => `${fileOf(name, w, ext)} ${w}w`).join(", ");

// A 1 × 1 transparent GIF: an image's place-holder until it is near (its width and height keep its box).
const BLANK = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

/**
 * A render below the hero: requested only when it comes within about 600 px of the screen (an IntersectionObserver),
 * not by the browser's own lazy loading, which on phones starts these during the first paint and slows the hero's
 * LCP. Its width and height are set from the start, so nothing moves when it arrives.
 */
function Picture({ name, alt, sizes, className }) {
  const [w, h, widths] = IMAGES[name];
  const img = useRef(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = img.current;
    if (!el || !("IntersectionObserver" in window)) return setNear(true);
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setNear(true), io.disconnect()), { rootMargin: "600px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  // Without JavaScript (and for crawlers that don't run it) the observer never fires: a <noscript> copy of the full
  // <picture> takes the placeholder's place (the placeholder is hidden by the <style> inside it).
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const fallback =
    `<style>img[data-defer]{display:none}</style><picture><source type="image/avif" srcset="${esc(setOf(name, widths, "avif"))}" sizes="${esc(sizes)}" />` +
    `<img src="${esc(fileOf(name, widths[Math.min(1, widths.length - 1)], "webp"))}" srcset="${esc(setOf(name, widths, "webp"))}" sizes="${esc(sizes)}" width="${w}" height="${h}" alt="${esc(alt)}" loading="lazy" decoding="async" class="${esc(className)}" /></picture>`;
  return (
    <>
    <noscript dangerouslySetInnerHTML={{ __html: fallback }} />
    <picture>
      {near && <source type="image/avif" srcSet={setOf(name, widths, "avif")} sizes={sizes} />}
      <img
        data-defer=""
        ref={img}
        src={near ? fileOf(name, widths[Math.min(1, widths.length - 1)], "webp") : BLANK}
        srcSet={near ? setOf(name, widths, "webp") : undefined}
        sizes={near ? sizes : undefined}
        width={w}
        height={h}
        alt={alt}
        decoding="async"
        className={className}
      />
    </picture>
    </>
  );
}

// Phones show a tall slice under a dark shade: a smaller file is enough there, and the hero paints sooner.
const BG_SIZES = "(max-width: 767px) 70vw, 100vw";
// The two background scenes (bg-hero, bg-closing): whatever widths have been exported; none yet = a marked slot.
const bgWidths = (slot) =>
  Object.keys(files)
    .map((p) => p.match(new RegExp(`/bg-${slot}-(\\d+)\\.avif$`))?.[1])
    .filter(Boolean)
    .map(Number)
    .sort((a, b) => a - b);

/** A full-bleed background scene that drifts slowly with the scroll, and the shade that keeps the text readable. */
function Backdrop({ slot, file, alt, shade, eager = false }) {
  const layer = useRef(null);
  useParallax(layer, { amount: 4 });
  const widths = bgWidths(slot);
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      <div ref={layer} className="absolute inset-x-0 -top-[6%] h-[112%]">
        {widths.length > 0 ? (
          <picture>
            <source type="image/avif" srcSet={setOf(`bg-${slot}`, widths, "avif")} sizes={BG_SIZES} />
            <img
              src={fileOf(`bg-${slot}`, widths[Math.floor(widths.length / 2)], "webp")}
              srcSet={setOf(`bg-${slot}`, widths, "webp")}
              sizes={BG_SIZES}
              alt={alt}
              loading={eager ? "eager" : "lazy"}
              fetchPriority={eager ? "high" : undefined}
              decoding="async"
              className="h-full w-full object-cover"
            />
          </picture>
        ) : (
          <div className="h-full w-full" style={{ backgroundImage: "radial-gradient(70% 60% at 78% 32%, color-mix(in srgb, var(--color-ink) 80%, var(--color-forest)), transparent), linear-gradient(to bottom, var(--color-forest), var(--color-deep-grid))" }} />
        )}
      </div>
      <div className="absolute inset-0" style={{ backgroundImage: shade }} />
      {widths.length === 0 && (
        <span className="absolute right-6 top-20 inline-flex items-center gap-2 rounded-full border border-dashed border-white/60 bg-deep-grid px-3.5 py-1.5 text-micro font-semibold text-white">
          <ImageIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
          PHOTO TO COME: {file}
        </span>
      )}
    </div>
  );
}

/*
 * The hero's background: two scenes, crossfading (1 s) every 3 s with a slow zoom (Ken Burns), looping; the copy
 * stays put. Slide 1 is the LCP image (eager, high priority, preloaded in the head: routes.js `lcpPreload`). Nothing
 * else runs at load: once the page has loaded and the browser is idle, slide 2 is added and the show (and the
 * zoom) starts. CSS opacity and transform only. Dots and a Pause button; reduced motion: slide 1 only, no zoom, no controls.
 */
const SLIDES = [
  { slot: "hero", alt: "Illustrative image: a solar park, transmission towers and a substation at dusk" },
  { slot: "hero2", alt: "Illustrative image: solar panels, transmission towers and wind turbines on green hills at sunrise" },
];
const SLIDE_MS = 3000;

function HeroSlides() {
  const layer = useRef(null);
  useParallax(layer, { amount: 4 });
  const [loaded, setLoaded] = useState(false);
  const [on, setOn] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    if (mq.matches) return;
    let idle = 0;
    const go = () => (idle = (window.requestIdleCallback ?? ((f) => setTimeout(f, 200)))(() => setLoaded(true), { timeout: 3000 }));
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => {
      window.removeEventListener("load", go);
      (window.cancelIdleCallback ?? clearTimeout)(idle);
    };
  }, []);
  useEffect(() => {
    if (!loaded || !playing || reduced) return;
    const t = setInterval(() => !document.hidden && setOn((i) => (i + 1) % SLIDES.length), SLIDE_MS);
    return () => clearInterval(t);
  }, [loaded, playing, reduced]);
  return (
    <>
      <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
        <div ref={layer} data-show={(loaded && playing) || undefined} className="absolute inset-x-0 -top-[6%] h-[112%]">
          {SLIDES.map((sl, i) => {
            const widths = bgWidths(sl.slot);
            if (i > 0 && (!loaded || reduced)) return null;
            return (
              <picture key={sl.slot} className="about-slide absolute inset-0" data-on={i === on || undefined} data-lcp={i === 0 || undefined}>
                <source type="image/avif" srcSet={setOf(`bg-${sl.slot}`, widths, "avif")} sizes={BG_SIZES} />
                <img
                  src={fileOf(`bg-${sl.slot}`, widths[Math.floor(widths.length / 2)], "webp")}
                  srcSet={setOf(`bg-${sl.slot}`, widths, "webp")}
                  sizes={BG_SIZES}
                  alt={sl.alt}
                  loading={i === 0 ? "eager" : "lazy"}
                  fetchPriority={i === 0 ? "high" : "low"}
                  decoding={i === 0 ? "sync" : "async"}
                  className="h-full w-full object-cover"
                />
              </picture>
            );
          })}
        </div>
        <div className="absolute inset-0" style={{ backgroundImage: HERO_SHADE }} />
      </div>
      {/* The controls (not under reduced motion): a dot per scene and Pause. Above the copy; phones: near the top
          (the fixed contact bar covers the hero's foot there), from 768 px: bottom-right. */}
      <div className="absolute right-4 top-20 z-20 flex items-center gap-1 rounded-full border border-white/20 bg-deep-grid/70 p-1 backdrop-blur-sm motion-reduce:hidden md:bottom-5 md:right-8 md:top-auto">
        {SLIDES.map((sl, i) => (
          <button
            key={sl.slot}
            type="button"
            onClick={() => {
              setLoaded(true);
              setOn(i);
            }}
            aria-label={`Show background ${i + 1} of ${SLIDES.length}`}
            aria-current={i === on || undefined}
            className="group grid h-11 w-11 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-accent"
          >
            <span aria-hidden="true" className={`block h-2.5 rounded-full transition-[width,background-color] duration-base ${i === on ? "w-6 bg-accent" : "w-2.5 bg-white/50 group-hover:bg-white"}`} />
          </button>
        ))}
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-pressed={!playing}
          aria-label={playing ? "Pause background slideshow" : "Play background slideshow"}
          className="grid h-11 w-11 place-items-center rounded-full text-white hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-accent"
        >
          {playing ? <Pause aria-hidden="true" className="h-4 w-4" strokeWidth={2.2} /> : <Play aria-hidden="true" className="h-4 w-4" strokeWidth={2.2} />}
        </button>
      </div>
    </>
  );
}

const PAD2 = (n) => String(n).padStart(2, "0");
const H2 = "text-h1 font-semibold text-white text-balance";
const LINK = "group/arrow inline-flex min-h-11 items-center gap-1.5 text-button font-semibold text-accent hover:text-white focus-visible:text-white focus-visible:outline-2 focus-visible:outline-offset-4";
const HERO_SHADE = "linear-gradient(90deg, rgb(9 28 22 / 0.92) 0%, rgb(28 44 92 / 0.62) 48%, rgb(28 44 92 / 0.18) 100%), linear-gradient(to top, #091C16 0%, rgb(9 28 22 / 0) 38%), linear-gradient(to bottom, rgb(9 28 22 / 0.7), rgb(9 28 22 / 0) 24%)";
const CLOSE_SHADE = "linear-gradient(to bottom, #091C16 0%, rgb(9 28 22 / 0.72) 30%, rgb(28 44 92 / 0.45) 70%, rgb(9 28 22 / 0.85) 100%)";

function Eyebrow({ children }) {
  return (
    <p data-sr className="flex items-center gap-3 eyebrow text-label">
      <span aria-hidden="true" className="h-px w-8 bg-accent" />
      {children}
    </p>
  );
}

function Hero() {
  const root = useRef(null);
  const intro = useIntro(root, ({ tl, q }) => {
    tl.fromTo(q("[data-a]"), { opacity: 0, y: RISE }, { opacity: 1, y: 0, duration: DUR.slow, stagger: STAGGER, clearProps: "all" });
  });
  return (
    <section ref={root} data-intro={intro} data-ground="dark" className="relative isolate flex min-h-[min(calc(100svh-4rem),75rem)] flex-col overflow-hidden bg-deep-grid text-white">
      <HeroSlides />
      <div className="container-site flex w-full flex-1 flex-col pb-24 pt-8 md:pt-10">
        {/* The page's h1 and the breadcrumbs on one row, as on every page hero. */}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <h1 data-a className="shrink-0 eyebrow text-label">
            About NexEra PowerTech
          </h1>
          <Crumbs trail={[["About", "/about"]]} />
        </div>
        <div className="mt-auto pt-16">
          <h2 data-a className="about-rise max-w-[16ch] text-display font-semibold text-balance">
            Powering a More Resilient Energy Future.
          </h2>
          <p data-a className="mt-6 max-w-[38rem] text-lead text-paper/90">
            NexEra PowerTech supplies advanced battery energy storage systems from TCL and Hithium, connecting proven technology with the energy needs of India’s homes, businesses and grids.
          </p>
          <ul data-a className="mt-8 flex flex-wrap gap-2.5">
            {CHIPS.map((c) => (
              <li key={c} className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-deep-grid/70 px-3.5 py-2 text-small text-white">
                <Check aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-accent" strokeWidth={2.6} />
                {c}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <a
        href="#story"
        onClick={scrollToId("story")}
        className="absolute bottom-5 left-1/2 grid h-11 w-11 -translate-x-1/2 place-items-center rounded-full border border-white/30 text-white hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 max-md:hidden"
      >
        <span className="sr-only">Scroll to our story</span>
        <ChevronDown aria-hidden="true" className="about-nudge h-5 w-5" strokeWidth={1.8} />
      </a>
    </section>
  );
}

/** Vision, goals and how we work as tabs (arrow keys move; every panel is in the page). */
function VisionTabs() {
  const [on, setOn] = useState(0);
  const base = useId();
  const tabs = useRef([]);
  const items = [
    {
      label: "Our vision",
      body: (
        <p className="text-h3 font-medium leading-snug text-white">
          To make reliable, safe and affordable energy storage a normal part of every Indian business, home and grid, and to build the skilled network that keeps those systems running.
        </p>
      ),
    },
    {
      label: "Our goals",
      body: (
        <ul className="divide-y divide-white/15 border-y border-white/15">
          {GOALS.map((g, i) => (
            <li key={g} className="flex gap-4 py-4 text-body text-paper/90">
              <span aria-hidden="true" className="mt-0.5 text-small font-semibold tabular-nums text-accent">
                {PAD2(i + 1)}
              </span>
              {g}
            </li>
          ))}
        </ul>
      ),
    },
    {
      label: "How we work",
      body: (
        <div className="space-y-4">
          <p className="text-h3 font-medium leading-snug text-white">We don’t just ship equipment.</p>
          <p className="text-body text-paper/85">A battery system is only as good as its design and commissioning. NexEra PowerTech stands behind every project.</p>
        </div>
      ),
    },
  ];
  const onKeyDown = (e) => {
    const n = items.length;
    const to = { ArrowRight: (on + 1) % n, ArrowDown: (on + 1) % n, ArrowLeft: (on - 1 + n) % n, ArrowUp: (on - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setOn(to);
    tabs.current[to]?.focus();
  };
  return (
    <div data-sr>
      <div role="tablist" aria-label="Our vision and goals" onKeyDown={onKeyDown} className="flex flex-wrap gap-2">
        {items.map((t, i) => (
          <button
            key={t.label}
            ref={(el) => (tabs.current[i] = el)}
            type="button"
            role="tab"
            id={`${base}-t${i}`}
            aria-selected={i === on}
            aria-controls={`${base}-p${i}`}
            tabIndex={i === on ? 0 : -1}
            onClick={() => setOn(i)}
            className={`min-h-11 rounded-full border px-5 text-button font-semibold transition-colors duration-fast focus-visible:outline-2 focus-visible:outline-offset-2 ${
              i === on ? "border-accent bg-accent text-on-accent" : "border-white/25 text-white hover:border-white/60"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {/* Stacked in one cell, so switching never changes the height. */}
      <div className="mt-8 grid">
        {items.map((t, i) => (
          <div
            key={t.label}
            role="tabpanel"
            id={`${base}-p${i}`}
            aria-labelledby={`${base}-t${i}`}
            inert={i === on ? undefined : true}
            className={`col-start-1 row-start-1 transition-opacity duration-base motion-reduce:transition-none ${i === on ? "opacity-100" : "invisible opacity-0"}`}
          >
            {t.body}
          </div>
        ))}
      </div>
    </div>
  );
}

/** The five steps on a line that fills as they scroll through (down the side on phones, across on desktop). */
function Journey() {
  const box = useRef(null);
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)");
  const step = useScrollSteps(box, JOURNEY.length + 1, { start: "top 78%", end: "bottom 55%", enabled: !reduce, toStep: journeyStep });
  const lit = (i) => reduce || i < step;
  return (
    <div ref={box} className="relative mt-14">
      <span aria-hidden="true" className="absolute bottom-4 left-[0.6875rem] top-3 w-0.5 bg-white/15 lg:bottom-auto lg:left-0 lg:right-0 lg:top-[0.6875rem] lg:h-0.5 lg:w-auto" />
      <span
        aria-hidden="true"
        className="absolute bottom-4 left-[0.6875rem] top-3 w-0.5 origin-top bg-accent [scale:1_var(--s)] lg:bottom-auto lg:left-0 lg:right-0 lg:top-[0.6875rem] lg:h-0.5 lg:w-auto lg:origin-left lg:[scale:var(--s)_1]"
        style={{ "--s": reduce ? 1 : "var(--progress, 0)" }}
      />
      <ol className="relative grid gap-10 lg:grid-cols-5 lg:gap-6">
        {JOURNEY.map((j, i) => (
          <li key={j.title} className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-5 lg:block">
            <span aria-hidden="true" className={`mt-0.5 block h-6 w-6 rounded-full border-2 transition-colors duration-base lg:mt-0 ${lit(i) ? "border-accent bg-accent" : "border-white/40 bg-forest"}`} />
            <div className="lg:mt-6">
              <p aria-hidden="true" className="text-small font-semibold tabular-nums text-accent">
                {PAD2(i + 1)}
              </p>
              <h3 className="mt-1 text-h3 font-semibold text-white">{j.title}</h3>
              <p className="mt-2 text-body text-paper/85">{j.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
// Node i sits at i / 5 of the line: it lights as the fill reaches it.
const journeyStep = (p) => Math.floor(p * JOURNEY.length + 0.001) + 1;

export default function About() {
  // The site's scroll reveal: headings rise from their masks, copy and cards fade up (lib/scrollReveal).
  const root = useRef(null);
  const reveal = useScrollReveal(root);
  return (
    <div ref={root} data-sr-state={reveal} className="bg-deep-grid">
      <Hero />

      {/* 2. Introduction: the statement left, the story right, a wide image running off the right edge, the figures. */}
      <section id="story" aria-labelledby="story-title" className="scroll-mt-16 overflow-hidden bg-deep-grid text-white">
        <div className="container-site pt-section">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-20">
            <div>
              <Eyebrow>Who we are</Eyebrow>
              <h2 id="story-title" data-sr="heading" className={`mt-5 ${H2} lg:text-[clamp(2.75rem,1.4rem+2.6vw,4rem)] lg:leading-[1.08]`}>
                Bridging Energy Technology and <span className="whitespace-nowrap">Real-World</span> Applications.
              </h2>
            </div>
            <div className="lg:pt-16">
              <p data-sr className="text-lead text-paper/90">
                NexEra PowerTech is an energy storage company built by people who have spent 15+ years in Indian solar. Our promoters have designed, installed and maintained solar plants, traded solar modules at container scale, and distributed inverters across the country. We know what works on Indian rooftops and factory floors, and what fails. NexEra PowerTech brings that experience to battery energy storage (BESS).
              </p>
              <p data-sr className="mt-6 text-body text-paper/80">
                We are an authorised distributor of TCL and Hithium, two leading global energy storage manufacturers. We supply their systems across India and back each one with local design, commissioning, training and service.
              </p>
            </div>
          </div>
        </div>
        {/* The line-up, centred in the content area, a "+" on each product. */}
        <div className="container-site mt-16 lg:mt-20">
          <figure
            data-sr
            className="rounded-[2rem] px-4 pb-4 pt-8 lg:px-10 lg:pt-12"
            style={{ backgroundImage: "linear-gradient(to top, rgb(9 28 22 / 0.55) 4%, transparent 22%), radial-gradient(75% 95% at 50% 62%, color-mix(in srgb, var(--color-signal) 22%, var(--color-ink)), var(--color-forest) 78%)" }}
          >
            <div className="mx-auto max-w-[56rem]">
              <LineupSpots />
            </div>
          </figure>
        </div>
        <div className="container-site pb-section pt-14 lg:pt-20">
          <dl className="grid gap-8 border-t border-white/15 pt-10 md:grid-cols-3 md:gap-6">
            <div data-sr className="flex flex-col-reverse gap-2">
              <dt className="text-body text-paper/85">technology partners: TCL and Hithium</dt>
              <dd className="text-display font-semibold leading-none text-accent">
                <CountUp value="2" />
              </dd>
            </div>
            <div data-sr className="flex flex-col-reverse gap-2">
              <dt className="text-body text-paper/85">system range: residential, C&amp;I and utility-scale</dt>
              <dd className="text-[clamp(1.75rem,1.1rem+2.1vw,2.75rem)] font-semibold leading-tight text-accent">
                8&nbsp;kWh to <CountUp value="6.25 MWh" />
              </dd>
            </div>
            <div data-sr className="flex flex-col-reverse gap-2">
              <dt className="text-body text-paper/85">years our promoters have spent in Indian solar</dt>
              <dd className="text-display font-semibold leading-none text-accent">
                <CountUp value="15+" />
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* 3. Vision and goals: tabs beside one image. */}
      <section aria-labelledby="vision" className="bg-forest text-white">
        <div className="container-site grid items-center gap-12 py-section lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-20">
          <div>
            <Eyebrow>Our vision and goals</Eyebrow>
            <h2 id="vision" data-sr="heading" className={`mb-9 mt-5 ${H2}`}>
              What we are working towards
            </h2>
            <VisionTabs />
          </div>
          <div data-sr className="relative h-[22rem] overflow-hidden rounded-[2rem] bg-deep-grid lg:h-[34rem]">
            <span aria-hidden="true" className="absolute inset-0" style={{ background: "radial-gradient(60% 55% at 50% 45%, color-mix(in srgb, var(--color-signal) 16%, transparent), transparent)" }} />
            <Picture name="x5-from-above" sizes="(min-width: 1024px) 360px, 60vw" alt="TCL BlueArk X5 cabinet seen from above, with its inverter on the side" className="absolute inset-0 h-full w-full object-contain object-bottom px-8 pt-8" />
          </div>
        </div>
      </section>

      {/* 4. What we do: a row each, thumbnail, title, line. */}
      <section aria-labelledby="what" className="bg-deep-grid text-white">
        <div className="container-site py-section">
          <Eyebrow>What we do</Eyebrow>
          <h2 id="what" data-sr="heading" className={`mt-5 max-w-3xl ${H2}`}>
            Support that goes beyond the sale
          </h2>
          <ul className="mt-12 divide-y divide-white/15 border-y border-white/15">
            {SERVICES.map((s) => (
              <li key={s.title} data-sr className="group/row grid items-center gap-x-8 gap-y-4 py-8 sm:grid-cols-[8.5rem_minmax(0,1fr)] lg:grid-cols-[11rem_minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-x-12">
                <div className="h-36 w-36 overflow-hidden rounded-[1.5rem] bg-forest sm:h-[8.5rem] sm:w-[8.5rem] lg:h-44 lg:w-44">
                  <Picture name={s.image} alt={s.alt} sizes="180px" className="h-full w-full object-contain p-4 transition-transform duration-base ease-standard group-hover/row:scale-105 motion-reduce:transition-none motion-reduce:group-hover/row:scale-100" />
                </div>
                <h3 className="text-h3 font-semibold text-white lg:text-[1.75rem] lg:leading-tight">{s.title}</h3>
                <p className="text-body text-paper/85 sm:col-start-2 lg:col-start-3">
                  <LinkedText text={s.text} links={s.links} dark />
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 5. Technology partners: two large panels. */}
      <section aria-labelledby="partners" className="bg-forest text-white">
        <div className="container-site py-section">
          <Eyebrow>Our technology partners</Eyebrow>
          <h2 id="partners" data-sr="heading" className={`mt-5 max-w-4xl ${H2}`}>
            TCL and Hithium design and manufacture. We supply, commission and support.
          </h2>
          <ul className="mt-12 grid gap-6 lg:grid-cols-2">
            {PARTNERS.map((p) => (
              <li key={p.id} data-sr className="group/panel flex flex-col overflow-hidden rounded-[2rem] border border-white/10 bg-deep-grid">
                <div className={`relative h-72 sm:h-96 ${p.black ? "bg-black" : ""}`} style={p.black ? undefined : { backgroundImage: "radial-gradient(60% 70% at 50% 60%, color-mix(in srgb, var(--color-ink) 85%, var(--color-signal)), var(--color-deep-grid))" }}>
                  <Picture
                    name={p.image}
                    alt={p.alt}
                    sizes="(min-width: 1024px) 560px, 90vw"
                    className={`absolute inset-0 m-auto h-full w-full object-contain transition-transform duration-slow ease-standard group-hover/panel:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover/panel:scale-100 ${p.black ? "max-w-[43.75rem] p-4" : "p-8"}`}
                  />
                </div>
                <div className="flex flex-1 flex-col p-6 sm:p-9">
                  <span className="inline-flex h-14 items-center self-start rounded-card bg-white px-5">
                    <img src={p.logo} width={p.logoSize[0]} height={p.logoSize[1]} alt={`${p.name} logo`} loading="lazy" decoding="async" className={`${p.logoClass} w-auto`} />
                  </span>
                  <h3 className="mt-6 text-h3 font-semibold text-white">{p.name}</h3>
                  <p className="mt-3 text-body text-paper/85">{p.copy}</p>
                  <p className="mt-4 text-small font-semibold text-accent">NexEra PowerTech is an authorised distributor</p>
                  <div className="mt-auto flex flex-wrap gap-x-8 pt-6">
                    <Link to={`/partners/${p.id}`} className={LINK}>
                      <ArrowUnderline>About {p.name} in India</ArrowUnderline>
                    </Link>
                    <Link to={`/products?partner=${p.id}`} className={LINK}>
                      <ArrowUnderline>View {p.name} systems</ArrowUnderline>
                    </Link>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 6. The support journey. */}
      <section aria-labelledby="journey" className="bg-forest text-white">
        <div className="container-site border-t border-white/10 py-section">
          <Eyebrow>Support journey</Eyebrow>
          <h2 id="journey" data-sr="heading" className={`mt-5 max-w-3xl ${H2}`}>
            From your first question to long-term performance
          </h2>
          <Journey />
        </div>
      </section>

      {/* 7. Leadership. */}
      <section aria-labelledby="leadership" className="bg-deep-grid text-white">
        <div className="container-site py-section">
          <h2 id="leadership" data-sr="heading" className={H2}>
            Leadership
          </h2>
          <ul className="mt-12 grid gap-6 md:grid-cols-3">
            {LEADERS.map((l) => (
              <li key={l.name} data-sr className="rounded-[2rem] border border-white/10 bg-forest p-8">
                <span aria-hidden="true" className="grid h-16 w-16 place-items-center rounded-full bg-ink text-h4 font-semibold text-white">
                  {l.initials}
                </span>
                <p className="mt-10 text-h3 font-semibold text-white">{l.name}</p>
                <p className="mt-1 text-body text-paper/80">{l.role}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 8. Where we are. */}
      <section aria-labelledby="where" className="bg-deep-grid text-white">
        <div className="container-site border-t border-white/10 py-section">
          <h2 id="where" data-sr="heading" className={H2}>
            Where we are
          </h2>
          <ul className="mt-12 grid gap-6 md:grid-cols-3">
            <li data-sr className="flex flex-col rounded-[2rem] border border-white/10 bg-forest p-8">
              <MapPin aria-hidden="true" className="h-6 w-6 text-accent" strokeWidth={1.6} />
              <h3 className="mt-6 text-h3 font-semibold text-white">Head office</h3>
              <p className="mt-1 font-semibold text-paper/90">Bengaluru</p>
              <address className="mt-2 text-body not-italic text-paper/80">{ADDRESS}</address>
              <a href={DIRECTIONS_HREF} target="_blank" rel="noopener noreferrer" className={`${LINK} mt-auto pt-4`}>
                <ArrowUnderline>
                  Get directions<span className="sr-only"> to the head office (opens in a new tab)</span>
                </ArrowUnderline>
              </a>
            </li>
            <li data-sr className="flex flex-col rounded-[2rem] border border-white/10 bg-forest p-8">
              <MapPin aria-hidden="true" className="h-6 w-6 text-accent" strokeWidth={1.6} />
              <h3 className="mt-6 text-h3 font-semibold text-white">Branch office</h3>
              <p className="mt-1 font-semibold text-paper/90">Bengaluru</p>
              <address className="mt-2 text-body not-italic text-paper/80">{BRANCH_ADDRESS}</address>
            </li>
            <li data-sr className="flex flex-col rounded-[2rem] border border-white/10 bg-forest p-8">
              <GraduationCap aria-hidden="true" className="h-6 w-6 text-accent" strokeWidth={1.6} />
              <h3 className="mt-6 text-h3 font-semibold text-white">Kalaburagi</h3>
              <p className="mt-2 text-body text-paper/80">NexEra PowerTech Training Academy, opening 2027</p>
            </li>
          </ul>
          <div data-sr className="mt-8 flex flex-col gap-x-8 gap-y-1 sm:flex-row sm:flex-wrap sm:items-center">
            {PHONE && (
              <a href={phoneHref(PHONE)} className="inline-flex min-h-11 items-center gap-2 text-body font-semibold text-white hover:text-accent focus-visible:text-accent">
                <Phone aria-hidden="true" className="h-4 w-4 text-accent" strokeWidth={1.8} />
                {PHONE}
              </a>
            )}
            <a href={`mailto:${EMAIL}`} className="inline-flex min-h-11 items-center gap-2 text-body font-semibold text-white hover:text-accent focus-visible:text-accent">
              <Mail aria-hidden="true" className="h-4 w-4 text-accent" strokeWidth={1.8} />
              {EMAIL}
            </a>
            <Link to="/where-we-operate" className={`${LINK} sm:ml-auto`}>
              <ArrowUnderline>Where we operate</ArrowUnderline>
            </Link>
          </div>
        </div>
      </section>

      {/* 9. The closing visual. */}
      <section aria-labelledby="closing" data-ground="dark" className="relative isolate flex min-h-[32rem] items-start overflow-hidden bg-deep-grid text-white lg:min-h-[44rem]">
        <div className="absolute inset-0 -z-10">
          <Backdrop slot="closing" file="bg-about-closing.png" alt="Illustrative image: a solar park and a lit substation at night, with wind turbines on the hills" shade={CLOSE_SHADE} />
        </div>
        <div className="container-site w-full py-section text-center">
          <h2 id="closing" data-sr="heading" className="mx-auto max-w-[18ch] text-display font-semibold text-balance">
            Let’s Build a More Resilient Energy Future.
          </h2>
          <div data-sr className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <MagneticButton to="/solutions" arrow spotlight>
              Explore Our Solutions
            </MagneticButton>
            <MagneticButton to="/become-a-partner" variant="outline" sweep>
              Become a Partner
            </MagneticButton>
          </div>
        </div>
      </section>
    </div>
  );
}
