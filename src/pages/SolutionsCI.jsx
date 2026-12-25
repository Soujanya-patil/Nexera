import { lazy, Suspense } from "react";
import {
  BatteryCharging,
  Building2,
  EvCharger,
  Factory,
  Fuel,
  Gauge,
  Leaf,
  Network,
  Snowflake,
  Sun,
  Hotel,
  TrendingDown,
  Wallet,
  Warehouse,
  FlaskConical,
  RefreshCw,
  Thermometer,
  ShieldCheck,
  Activity,
  Shield,
  MonitorCheck,
  Expand,
  BadgeCheck,
  Wrench,
} from "lucide-react";
import { getProduct } from "../data/products";
import { CTA_TOPICS } from "../data/solutionTopics";
import { CI_FAQ } from "../data/solutions";
import { guideFor } from "../data/articleMeta";
import PeakShaving from "../components/solutions/PeakShaving";
import { AfterIdle, AppRail, ArrowLink, KeywordTicker, NearViewport, SectionRail } from "../components/solutions/Interactive";
const SegmentSwitcher = lazy(() => import("../components/solutions/SegmentSwitcher"));
const LoadShiftChart = lazy(() => import("../components/solutions/LoadShiftChart"));
import {
  BenefitStrip,
  CardGrid,
  CompareProvider,
  CtaBand,
  DataTable,
  FaqList,
  FeatureGrid,
  LayerStack,
  NumberedSteps,
  PartnerMark,
  Section,
  SolutionHero,
  SolutionProductCard,
  Stats,
} from "../components/solutions/SolutionBlocks";

/*
 * /solutions/commercial-industrial — copy from the director-approved Solutions content. Product
 * cards show the same values as data/products.js (where the content and the catalogue differ, the
 * catalogue's value is shown); the FAQ text comes from data/solutions.js and is also this page's
 * FAQPage data.
 */

const PARTNERS = [
  {
    id: "tcl",
    title: "TCL — A global technology group with massive industrial scale.",
    stats: [
      ["RMB 354+ billion", "total revenue (2025)"],
      ["160,000+", "employees"],
      ["1.3 billion+", "global users"],
      ["160+", "countries and regions"],
      ["RMB 60+ billion", "R&D investment (last six years)"],
      ["114,597", "patent applications"],
    ],
    copy: "TCL's energy-storage portfolio covers residential, C&I and energy-management solutions, including the BlueArk X5 and BlueArk W10.",
    statsFirst: true,
  },
  {
    id: "hithium",
    title: "Hithium — Energy storage is what Hithium does.",
    copy: "Founded in 2019, Hithium focuses specifically on energy-storage batteries and systems, supplying customers in 40+ countries and regions.",
    stats: [
      ["56.6 GWh", "energy-storage battery sales (2025)"],
      ["10.1 GWh", "energy-storage system sales (2025)"],
      ["1,080+", "R&D staff"],
      ["4,700+", "global patents and patent applications"],
    ],
  },
];
const PARTNER_NAMES = { tcl: "TCL", hithium: "Hithium" };

const PORTFOLIO = [
  {
    product: "tcl-blueark-w10",
    name: "TCL BlueArk W10",
    figures: "125 kW / 261 kWh",
    tagline: "High-Density Energy Storage for Serious C&I Loads",
    copy: "Designed for businesses requiring higher storage capacity in a compact footprint: 261 kWh in a single cabinet, 125 kW power, liquid-cooled.",
    specs: [
      "314 Ah LFP cells",
      "Intelligent liquid cooling",
      "8,000-cycle specification at 70% SOH",
      "95% DOD",
      "IP55",
      "125 kVA rated output",
      "<2% current THD",
      "Three-phase operation",
      "Stable operation in weak-grid conditions",
      "Three-phase imbalance correction",
      "All-in-one design with PCS and EMS",
      "Cloud-based monitoring and diagnostics",
      "Multiple fire-protection mechanisms",
    ],
    alt: "TCL BlueArk W10 liquid-cooled C&I battery energy storage cabinet",
    cta: "Explore BlueArk W10",
  },
  {
    // Catalogue facts only (data/products.js: tcl-blueark-x10, from its datasheet).
    product: "tcl-blueark-x10",
    name: "TCL BlueArk X10",
    figures: "125 kW / 261 kWh",
    tagline: "Multi-Energy Integration",
    copy: "A hybrid C&I energy storage system that supports PV and diesel-generator inputs for grid-connected, off-grid and weak-grid applications, including islands, industrial parks and microgrids.",
    specs: [
      "261 kWh LiFePO4 battery",
      "125 kW rated output power",
      "PV input up to 250 kWp",
      "1500 V platform, 300–1500 V MPPT range",
      "Up to 8 MPPTs, 2 strings per MPPT",
      "Built-in generator ATS",
      "Grid-tied/off-grid transfer under 20 ms",
      "Black start without grid or PV power",
      "Battery IP55 / inverter IP66",
    ],
    alt: "TCL BlueArk X10 C&I energy storage cabinet",
    cta: "Explore BlueArk X10",
  },
  {
    // Catalogue facts only (data/products.js: hithium-power-cabinet-1022).
    product: "hithium-power-cabinet-1022",
    name: "Hithium ∞Power 1022 kWh Cabinet",
    figures: "1022 kWh",
    tagline: "Energy Storage From a Battery Specialist",
    copy: "A 1022 kWh liquid-cooled cabinet that integrates battery, thermal management and control in a compact footprint.",
    specs: [
      "1022 kWh rated energy",
      "Liquid-cooled",
      "Battery, thermal management and control in one cabinet",
      "400 Vac grid connection, compatible with various PCS models",
      "Built-in EMU for real-time monitoring and data analysis",
      "Automatic on-grid / off-grid switching",
      "Grid-tied, off-grid and solar-storage hybrid use",
    ],
    note: "Hithium's broader cell portfolio includes cycle-life specifications up to 11,000 cycles, depending on cell model.",
    alt: "Hithium ∞Power 1022 kWh liquid-cooled energy storage cabinet",
    cta: "Explore Hithium 1022 kWh",
  },
  {
    product: "tcl-blueark-x5",
    name: "TCL BlueArk X5",
    figures: "50 kW / 100 kWh",
    tagline: "Compact. Integrated. Flexible.",
    copy: "An all-in-one C&I energy storage platform for businesses looking to combine solar, storage and backup power, with PV input, generator integration, black-start capability and remote monitoring.",
    specs: [
      "100 kWh LFP battery",
      "50 kW rated AC power",
      "PV input up to 100 kWp",
      "Generator interface",
      // The datasheet's words (p.1): "on/off-grid switching within 20ms".
      "On/off-grid switching within 20 ms",
      "6 MPPT channels",
      "Battery IP55 / inverter IP66",
    ],
    alt: "TCL BlueArk X5 all-in-one C&I battery energy storage system",
    cta: "Explore BlueArk X5",
  },
];

export default function SolutionsCI() {
  return (
    <div className="solutions-page segment-page">
      <SolutionHero
        segment="ci"
        crumb="Commercial & Industrial"
        eyebrow="Commercial & Industrial Energy Solutions"
        line1="Power Your Business."
        line2="Smarter."
        subheading="Intelligent Energy Storage for Commercial & Industrial Applications"
        body={[
          "Reduce peak demand. Store solar energy. Improve energy resilience. Take greater control of your electricity costs.",
          "NexEra PowerTech brings together advanced C&I Battery Energy Storage Systems from TCL and Hithium, engineered for demanding commercial and industrial applications.",
        ]}
        tagline="Solar + Storage + Energy Management. Built for performance. Designed for scale."
        cta={{ label: "Explore C&I Solutions", target: "ci-products" }}
        image={{
          scene: "ci",
          alt: "Render of three TCL battery cabinets beside a commercial building at dusk",
          position: "object-[55%_50%] md:object-[35%_50%] lg:object-[85%_50%]",
          credit: "Illustrative image",
        }}
      />
      {/* Sticky segment switcher (own chunk, mounted once the page is idle): shown once the hero has scrolled away. */}
      <AfterIdle>
        <Suspense fallback={null}>
          <SegmentSwitcher current="ci" />
        </Suspense>
      </AfterIdle>

      <BenefitStrip
        items={[
          { icon: Wallet, title: "Lower Operating Costs", text: "Peak shaving & energy arbitrage" },
          { icon: Sun, title: "Maximise Solar Usage", text: "Higher self-consumption" },
          { icon: BatteryCharging, title: "Reliable Backup Power", text: "Keep your operations running" },
          { icon: Leaf, title: "A Cleaner, Greener Future", text: "For your business and the planet" },
        ]}
      />
      <KeywordTicker
        label="C&I storage capabilities"
        items={["Peak Shaving", "Solar Self-Consumption", "Demand Management", "Backup Power", "Energy Arbitrage", "Grid & Renewable Integration"]}
      />

      <Section
        id="why-ci"
        push
        mark="Your Business"
        eyebrow="Why C&I energy storage"
        title="Energy Storage Built Around Your Business"
        intro="Electricity consumption is not constant. Your energy system shouldn't be either. Our commercial battery storage systems help businesses with:"
        introLinks={[{ text: "commercial battery storage systems", to: "/blog/commercial-industrial-bess-india-guide" }]}
      >
        <FeatureGrid
          items={[
            { icon: TrendingDown, title: "Peak Shaving", text: "Store energy when electricity is cheaper and discharge during high-demand periods." },
            { icon: Sun, title: "Solar Self-Consumption", text: "Capture excess daytime solar and use it when your facility needs it." },
            { icon: Gauge, title: "Demand Management", text: "Reduce peak demand and improve control over electricity costs.", links: [{ text: "Reduce peak demand", to: "/blog/peak-shaving-demand-charges-bess" }] },
            { icon: BatteryCharging, title: "Backup Power", text: "Keep critical loads operating during grid interruptions." },
            { icon: Wallet, title: "Energy Arbitrage", text: "Charge and discharge intelligently based on your tariff structure." },
            { icon: Network, title: "Grid & Renewable Integration", text: "Integrate solar, diesel generation, grid supply and battery storage into one coordinated system." },
          ]}
        />
        {/* Illustrative chart (own chunk, loaded near; its box is reserved). */}
        <NearViewport className="mt-12 aspect-[4/3] w-full max-w-3xl sm:aspect-[16/10]">
          <Suspense fallback={null}>
            <LoadShiftChart variant="ci" />
          </Suspense>
        </NearViewport>
      </Section>

      <Section
        id="partners"
        mark="One NexEra PowerTech Energy Ecosystem"
        tone="ice"
        eyebrow="Our global technology partners"
        title="Two Global Energy Storage Platforms. One NexEra PowerTech Energy Ecosystem."
        intro="We work with technology platforms that have significant global manufacturing, R&D and deployment experience."
      >
        <CardGrid columns={2}>
          {PARTNERS.map((p) => (
            <article key={p.id} className="group/card flex h-full flex-col rounded-card border border-line bg-white p-6 md:p-8">
              <PartnerMark partner={p.id} decorative />
              <h3 className="mt-5 text-h4 font-semibold text-ink">{p.title}</h3>
              {p.statsFirst ? (
                <>
                  <Stats items={p.stats} />
                  <p className="mt-5 flex-1 text-small text-copy">{p.copy}</p>
                </>
              ) : (
                <>
                  <p className="mt-3 text-small text-copy">{p.copy}</p>
                  <Stats items={p.stats} className="mt-5 flex-1 content-start" />
                </>
              )}
              <ArrowLink to={`/partners/${p.id}`} className="mt-6 self-start">
                View {PARTNER_NAMES[p.id]} systems
              </ArrowLink>
            </article>
          ))}
        </CardGrid>
      </Section>

      <Section
        id="ci-products"
        mark="Multiple Applications"
        eyebrow="Our C&I BESS portfolio"
        title="Four Solutions. Multiple Applications."
        intro="From a compact 100 kWh all-in-one system to 1022 kWh liquid-cooled cabinets, choose the platform that fits your site."
      >
        <CompareProvider>
          <CardGrid columns={2}>
            {PORTFOLIO.map((c) => (
              <SolutionProductCard key={c.product} {...c} product={getProduct(c.product)} />
            ))}
          </CardGrid>
        </CompareProvider>
      </Section>

      {/* Peak shaving: an illustrative day, the battery keeping the evening peak under the contract limit. */}
      <PeakShaving />

      <Section
        id="quality"
        push
        tone="ice"
        eyebrow="Quality you can measure"
        title="We Don't Judge BESS Quality by a Logo Alone."
        intro="We evaluate every system on the parameters that matter to an industrial customer."
      >
        <DataTable
          icons={{
            "Battery Chemistry": FlaskConical,
            "Cycle Life": RefreshCw,
            "Thermal Management": Thermometer,
            Safety: ShieldCheck,
            "Power Quality": Activity,
            Protection: Shield,
            Monitoring: MonitorCheck,
            Scalability: Expand,
            Certifications: BadgeCheck,
            Serviceability: Wrench,
          }}
          className="mt-10 max-w-4xl"
          caption="How NexEra PowerTech evaluates a BESS"
          head={["What matters", "What we look at"]}
          rows={[
            ["Battery Chemistry", "LFP cell technology"],
            ["Cycle Life", "Rated cycles & end-of-life criteria"],
            ["Thermal Management", "Air or liquid cooling architecture"],
            ["Safety", "BMS, thermal monitoring, fire detection & suppression"],
            ["Power Quality", "THD, power factor & grid response"],
            ["Protection", "IP rating, surge protection, isolation & fault protection"],
            ["Monitoring", "Remote diagnostics, EMS & cloud monitoring"],
            ["Scalability", "Parallel systems and capacity expansion"],
            ["Certifications", "IEC / CE / UN38.3 and model-specific standards"],
            ["Serviceability", "Remote O&M, diagnostics and component-level access"],
          ]}
        />
        <p className="mt-8 max-w-3xl font-semibold text-ink">
          The result? A BESS platform selected on engineering parameters, not marketing claims.
        </p>
      </Section>

      <Section
        id="safety"
        mark="Designed In"
        tone="night"
        title="Safety Isn't an Add-On. It's Designed In."
        intro="Modern BESS systems combine multiple layers of protection."
      >
        <LayerStack
          items={[
            { title: "Cell Level", text: "LFP chemistry plus temperature and voltage monitoring" },
            { title: "Module Level", text: "BMS-controlled protection and fault detection" },
            { title: "Battery Level", text: "Overcurrent, overvoltage and thermal protection" },
            { title: "Cabinet Level", text: "Smoke, gas and temperature detection, and fire suppression" },
            { title: "System Level", text: "EMS monitoring, alarms, remote diagnostics and controlled shutdown" },
          ]}
        />
        <p className="mt-10 max-w-3xl text-body text-paper/75">
          For example, the TCL BlueArk X5 incorporates battery protection, PV/AC surge protection, AFCI and fire-safety provisions, while the
          BlueArk W10 specifies liquid cooling and multiple fire-detection and suppression options.
        </p>
      </Section>

      <Section
        id="applications"
        push
        eyebrow="Applications"
        title="One Platform. Multiple Business Cases."
        intro="From manufacturing to commercial buildings, our C&I energy storage solutions help businesses across sectors."
      >
        <AppRail
          label="C&I applications"
          items={[
            { icon: Factory, title: "Manufacturing", text: "Peak-demand management and solar self-consumption" },
            { icon: Building2, title: "Commercial Buildings", text: "Load shifting and backup power" },
            { icon: Snowflake, title: "Cold Storage", text: "Reliable power and tariff optimisation" },
            { icon: Hotel, title: "Hotels & Hospitality", text: "Backup, solar utilisation and demand management" },
            { icon: Warehouse, title: "Retail & Warehouses", text: "Peak shaving and energy arbitrage" },
            { icon: Sun, title: "Solar + Storage", text: "Store excess solar and use it when generation falls" },
            { icon: Fuel, title: "Diesel Hybrid", text: "Coordinate solar, battery, DG and grid" },
            { icon: EvCharger, title: "EV Charging", text: "Manage high-power charging loads and reduce grid demand peaks" },
          ]}
        />
      </Section>

      <Section
        id="nexera-difference"
        mark="Engineer the Energy System"
        tone="ice"
        title="We Don't Just Sell a Battery. We Engineer the Energy System."
        intro="A battery is only one part of a successful BESS project. NexEra PowerTech evaluates:"
      >
        <NumberedSteps
          surface="bg-paper"
          items={[
            { title: "Load Profile", text: "15-minute / 30-minute demand pattern" },
            { title: "Tariff Structure", text: "Peak demand, TOD and energy charges", links: [{ text: "TOD and energy charges", to: "/blog/tod-tariff-karnataka-battery-storage" }] },
            { title: "Solar Generation", text: "Existing or proposed PV capacity" },
            { title: "Battery Sizing", text: "Power vs. energy requirement" },
            { title: "Backup Requirement", text: "Which loads must continue during an outage?" },
            { title: "Operating Strategy", text: "Peak shaving, self-consumption, arbitrage or backup" },
            { title: "Financial Model", text: "CAPEX, savings, payback and project returns" },
            { title: "Monitoring & O&M", text: "Remote monitoring, alerts and performance tracking" },
          ]}
        />
        <ArrowLink to="/become-a-partner" className="mt-12">
          For EPCs: Become a Partner
        </ArrowLink>
      </Section>

      <FaqList id="faq" tone="paper" title="C&I Energy Storage — Frequently Asked Questions" items={CI_FAQ} guide={guideFor("ci")} />

      <CtaBand
        id="contact-ci"
        title="Your Factory. Your Loads. Your Energy Strategy."
        subheading="Let's design the right BESS for your business."
        body="Share your monthly electricity bill, sanctioned load, 15-minute load profile and existing solar capacity, and NexEra PowerTech will help evaluate:"
        checklist={CTA_TOPICS.ci}
        segment="ci"
        button={{ label: "Design My Energy Storage System", to: "/contact?intent=ci" }}
      />
      {/* Last in the DOM, so keyboard users reach the page before the section dots. */}
      <SectionRail />
    </div>
  );
}
