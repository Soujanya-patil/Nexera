import { useRef } from "react";
import { Link } from "react-router-dom";
import { Database, Leaf, ShieldCheck, Sun } from "lucide-react";
import PillLink from "./PillLink";
import SceneImg from "./SceneImg";
import ParallaxMedia from "./ui/ParallaxMedia";
import { useEntrance } from "../lib/entrance";
import { useParallax } from "../lib/parallax";
import { useMediaQuery, useScrollSteps } from "../lib/scrollSteps";
import { DUR, EASE, STAGGER } from "../lib/tokens";

const benefits = [
  { icon: Database, label: "Lower energy bills", text: "Charge when power is cheap and discharge in the peak." },
  { icon: Leaf, label: "Fewer generator hours", text: "Replace generator runtime with clean backup.", filled: true },
  { icon: Sun, label: "Full solar use", text: "Store surplus instead of curtailing it." },
  { icon: ShieldCheck, label: "Stronger grid", text: "Smooth supply and support renewable growth." },
];

/**
 * Why Now — the editorial, storytelling section.
 * Entrance (the slowest on the page): the photograph opens from the left (a clip reveal) with a
 * gentle settle, then the eyebrow, heading, copy and link rise in, then the four benefits arrive.
 * Reading: as the section scrolls through, the benefits ACTIVATE one after another (ScrollTrigger
 * progress via useScrollSteps — so it reverses on the way up): the icon scales up slightly and takes
 * a green emphasis, the label brightens, and a short connector rule above it fills green.
 * Depth: the photograph drifts ~12 px with scroll and the copy ~3 px (both off under reduced motion
 * and halved on phones); the photo is over-sized so its edges never show.
 */
export default function HomeWhyNow() {
  const root = useRef(null);
  const list = useRef(null);
  const copy = useRef(null);
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)");
  // 0…4 benefits active, from the list's progress through the reading zone.
  const active = useScrollSteps(list, benefits.length + 1, { start: "top 72%", end: "bottom 42%", enabled: !reduce });
  const lit = (i) => reduce || i < active;
  useParallax(copy, { amount: 0.7 });
  const enter = useEntrance(
    root,
    ({ tl, q }) => {
      tl.fromTo(
        q('[data-e="image"]'),
        { opacity: 0, scale: 1.06 },
        { opacity: 1, scale: 1, duration: DUR.slow, ease: EASE.emphasized, clearProps: "all" },
        0
      )
        .fromTo(q('[data-e="copy"]'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: DUR.slow, stagger: STAGGER, clearProps: "all" }, 0.55)
        .fromTo(q('[data-e="benefit"]'), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: DUR.slow, stagger: STAGGER, clearProps: "all" }, 1.0)
        .fromTo(q('[data-e="benefit"] [data-icon]'), { scale: 0.6, rotate: -14 }, { scale: 1, rotate: 0, duration: DUR.slow, stagger: STAGGER, ease: EASE.emphasized, clearProps: "all" }, 1.0);
    },
    { start: "top 70%" }
  );

  return (
    <section ref={root} data-enter={enter} className="relative overflow-hidden bg-deep-grid text-white">
      {/* Closest existing asset to the mockup's sunset skyline (no new imagery for now).
          TODO(india-imagery): energy-night is a cityscape not identified as Indian. */}
      {/* A backdrop: hidden from screen readers (aria-hidden); the photo still carries a description. */}
      <div data-e="image" aria-hidden="true" className="absolute inset-0">
        <ParallaxMedia amount={2}>
          <SceneImg
            name="energy-night"
            alt="City skyline at dusk, overlaid with a glowing network of connected points"
            className="h-full w-full object-cover object-[50%_60%]"
          />
        </ParallaxMedia>
      </div>
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-deep-grid/95 via-deep-grid/75 to-deep-grid/30" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-deep-grid/80 to-transparent" />

      <div className="relative grid container-site items-center gap-12 py-section lg:grid-cols-2">
        <div ref={copy}>
          <p data-e="copy" className="eyebrow text-paper/80">
            Why Energy Storage, Why Now
          </p>
          <h2 id="why-storage-title" data-e="copy" className="mt-eyebrow text-h2 font-semibold">
            {/* The space keeps the two lines apart in the heading's text; before a <br> it renders nothing. */}
            Why Battery Energy Storage?{" "}
            <br />
            Lower Bills, Fewer Generator Hours, a Stronger Grid
          </h2>
          <p data-e="copy" className="mt-heading max-w-measure text-body text-paper/90">
            Solar only produces by day, but electricity costs most in the evening peak and outages do not wait for
            sunshine. A BESS shifts power to when you need it, keeps sites running when the grid fails, and helps the
            grid{" "}
            <Link to="/blog/why-india-needs-battery-energy-storage" className="font-semibold text-accent underline underline-offset-4 hover:text-white focus-visible:text-white">
              absorb more renewable energy
            </Link>
            . New to the topic? Read{" "}
            <Link to="/blog/what-is-bess" className="font-semibold text-accent underline underline-offset-4 hover:text-white focus-visible:text-white">
              What is a BESS?
            </Link>
          </p>
          <div data-e="copy" className="mt-8">
            <PillLink to="/contact" arrow spotlight>
              Get a Sizing Check
            </PillLink>
          </div>
        </div>

        <ul ref={list} className="grid grid-cols-2 gap-x-8 gap-y-10 lg:justify-self-end">
          {benefits.map(({ icon: Icon, label, text, filled }, i) => {
            const on = lit(i);
            return (
              <li key={label} data-e="benefit" className="group/benefit relative max-w-[12rem] pt-4">
                {/* Connector rule: fills green as this benefit activates */}
                <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-white/12" />
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-0 h-px w-full origin-left bg-accent/80 transition-[scale] duration-slow ease-standard ${on ? "scale-x-100" : "scale-x-0"}`}
                />
                <span
                  data-icon
                  className={`grid h-11 w-11 place-items-center rounded-full transition-[translate,scale,background-color,box-shadow,opacity] duration-base ease-standard group-hover/benefit:-translate-y-1 group-focus-visible/benefit:-translate-y-1 group-focus-within/benefit:-translate-y-1 ${
                    filled ? "bg-accent text-on-accent" : on ? "bg-accent/12 text-accent" : "text-accent"
                  } ${on ? "scale-110 opacity-100 shadow-[0_0_0_1px_color-mix(in_srgb,var(--accent)_35%,transparent)]" : "scale-100 opacity-60"}`}
                >
                  <Icon aria-hidden="true" className={filled ? "h-5 w-5" : "h-7 w-7"} strokeWidth={1.6} />
                </span>
                <p
                  className={`mt-3 text-small font-semibold transition-colors duration-base group-hover/benefit:text-white group-focus-visible/benefit:text-white group-focus-within/benefit:text-white ${
                    on ? "text-white" : "text-paper/65"
                  }`}
                >
                  {label}
                </p>
                <p className="mt-1 text-small text-paper/80">{text}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
