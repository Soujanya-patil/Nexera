import { useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { BadgeCheck, ChevronRight, GraduationCap, Ruler, Wrench } from "lucide-react";
import { FaqList, FeatureGrid, Section, Stats } from "../components/solutions/SolutionBlocks";
import { Spotlight } from "../components/solutions/Interactive";
import MagneticButton from "../components/ui/MagneticButton";
import ProductCard from "../components/catalogue/ProductCard";
import HomeCta from "../components/HomeCta";
import NotFound from "./NotFound";
import { partnerOf } from "../data/products";
import { PARTNER_LINE, PARTNER_WHY, getPartnerPage, partnerFaq, partnerProducts } from "../data/partners";
import { useIntro } from "../lib/intro";
import { useScrollReveal } from "../lib/scrollReveal";
import { scrollToId } from "../lib/scrollTo";
import { DUR, EASE, STAGGER } from "../lib/tokens";

const WHY_ICONS = [BadgeCheck, Ruler, GraduationCap, Wrench];

/**
 * /partners/:partnerId — one page per technology partner (Hithium, TCL), so each brand
 * has a real page to be found by: the hero (logo, "{Partner} energy storage in India"), about the
 * partner with the figures the site already shows, its systems from the catalogue, why buy it
 * through NEXERA, the FAQ (also the page's
 * FAQPage data) and the homepage's closing band.
 *
 * Built only from existing components (the Solutions pages' sections, the catalogue's product cards,
 * the homepage's closing band) and existing copy (data/partners.js names the source of every line).
 * NEXERA is the authorised distributor; the partner designs and manufactures the systems.
 */
export default function Partner() {
  const { partnerId } = useParams();
  const page = getPartnerPage(partnerId);
  if (!page) return <NotFound />;
  return <PartnerPage key={page.id} page={page} />;
}

function PartnerPage({ page }) {
  const { id, name, interest, about } = page;
  // The cards: the catalogue's listed systems (a `listed: false` system keeps its own page and its FAQ mention).
  const products = partnerProducts(id).filter((p) => p.listed !== false);
  const contact = `/#contact?interest=${interest}`;
  const list = useRef(null);
  const reveal = useScrollReveal(list);

  return (
    <div>
      <PartnerHero id={id} name={name} contact={contact} />

      <Section id="about" eyebrow="Technology partner" title={`About ${name}`} intro={about.copy} introLinks={about.links}>
        <Stats items={about.stats} className={`mt-8 max-w-4xl ${about.stats.length === 4 ? "sm:grid-cols-4" : "sm:grid-cols-3"}`} />
      </Section>

      <Section
        id="systems"
        tone="ice"
        title={`${name} systems available through NexEra PowerTech`}
        className="scroll-mt-16"
      >
        {/* Two or four systems: two columns, centred (one on phones); otherwise three columns from 1024 px —
            so no row ends in an empty slot. */}
        <ul
          ref={list}
          data-sr-state={reveal}
          className={`mt-10 grid gap-6 sm:grid-cols-2 ${products.length === 2 || products.length === 4 ? "mx-auto max-w-[54rem]" : "lg:grid-cols-3"}`}
        >
          {products.map((p) => (
            <li data-sr key={p.id}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      </Section>

      <Section id="why" title={`Why buy ${name} through NexEra PowerTech`}>
        <FeatureGrid columns={4} items={PARTNER_WHY.map((w, i) => ({ ...w, icon: WHY_ICONS[i] }))} />
      </Section>

      <FaqList id="faq" title={`${name} in India — Frequently Asked Questions`} items={partnerFaq(id)} />

      <HomeCta contactTo={contact} />
    </div>
  );
}

/**
 * The partner's hero, in the Solutions heroes' type and dark ground (no photo: the logo leads). The
 * visible breadcrumb matches the structured data (Products › partner). Entrance on client-side
 * navigation only (lib/intro), as on the other heroes.
 */
function PartnerHero({ id, name, contact }) {
  const root = useRef(null);
  const logo = partnerOf(id);
  const intro = useIntro(root, ({ tl, q }) => {
    const done = { clearProps: "all" };
    tl.fromTo(q('[data-a="logo"]'), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: DUR.base, ease: EASE.standard, ...done }, 0)
      .fromTo(q('[data-a="line"]'), { opacity: 1, yPercent: 100 }, { yPercent: 0, duration: DUR.slow, ease: EASE.emphasized, stagger: STAGGER, ...done }, 0.1)
      .fromTo(q('[data-a="desc"]'), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: DUR.base, ease: EASE.standard, ...done }, 0.3)
      .fromTo(q('[data-a="cta"]'), { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: DUR.base, stagger: STAGGER, ease: EASE.standard, ...done }, 0.5);
  });

  return (
    <section ref={root} className="relative overflow-hidden bg-deep-grid hero-ground text-white">
      <Spotlight />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(50% 70% at 85% 30%, color-mix(in srgb, var(--accent) 10%, transparent), transparent 70%)" }} />
      <div data-intro={intro} className="relative container-site py-14 lg:py-20">
        <nav aria-label="Breadcrumb" className="text-micro text-paper/75">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link to="/" className="hit-area hover:text-white focus-visible:text-white">
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5" />
            </li>
            <li>
              <Link to="/products" className="hit-area hover:text-white focus-visible:text-white">
                Products
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5" />
            </li>
            <li aria-current="page" className="text-paper/90">
              {name}
            </li>
          </ol>
        </nav>
        <div className="mt-10 max-w-2xl">
          {/* The logo on a light panel (as on the product pages). */}
          <div data-a="logo" className="inline-flex h-14 items-center rounded-control bg-white px-5">
            {logo ? (
              <img src={logo.logo} alt={`${name} logo`} width={logo.logoSize?.[0]} height={logo.logoSize?.[1]} decoding="async" className="h-6 w-auto" />
            ) : (
              // The site's typeset wordmark for a partner without a logo file (as PartnerMark sets it).
              <span className="text-2xl font-semibold uppercase leading-6 tracking-tight text-ink">{name}</span>
            )}
          </div>
          <h1 className="mt-6 text-display font-semibold">
            <span className="line-mask">
              <span data-a="line" className="block">
                {name} energy storage
              </span>
            </span>{" "}
            <span className="line-mask">
              <span data-a="line" className="block text-accent">
                in India
              </span>
            </span>
          </h1>
          <p data-a="desc" className="mt-6 max-w-xl text-lead text-paper/90">
            {PARTNER_LINE}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <span data-a="cta" className="inline-block">
              <MagneticButton to="#systems" onClick={scrollToId("systems")} arrow spotlight>
                See {name} systems
              </MagneticButton>
            </span>
            <span data-a="cta" className="inline-block">
              <MagneticButton to={contact} variant="outline" sweep>
                Contact Us
              </MagneticButton>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
