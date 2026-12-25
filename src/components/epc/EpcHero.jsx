import { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import MagneticButton from "../ui/MagneticButton";
import SceneImg from "../SceneImg";
import { depth, usePointerDepth } from "../../lib/pointerDepth";
import { useIntro } from "../../lib/intro";
import { scrollToId } from "../../lib/scrollTo";
import { DUR, EASE, STAGGER } from "../../lib/tokens";

/**
 * For EPCs hero. One real deployment image (Hithium outdoor cabinets on site) fills the right of the
 * frame and fades into the dark ground behind the copy. Entrance (GSAP, lib/intro): eyebrow, then
 * the two headline lines, the supporting copy, then the image settling in, and the CTAs last. On desktop
 * the image drifts a few pixels with the pointer; nothing moves under reduced motion.
 */
export default function EpcHero() {
  const root = useRef(null);
  usePointerDepth(root);
  const intro = useIntro(root, ({ tl, q }) => {
    const done = { clearProps: "all" };
    tl.fromTo(q('[data-a="eyebrow"]'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: DUR.base, ...done }, 0)
      .fromTo(q('[data-a="line1"]'), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: DUR.slow, ...done }, 0.12)
      .fromTo(
        q('[data-a="line2"]'),
        { opacity: 0, y: 44 },
        { opacity: 1, y: 0, duration: DUR.slow, ease: EASE.emphasized, ...done },
        0.26
      )
      .fromTo(q('[data-a="desc"]'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: DUR.base, ease: EASE.standard, ...done }, 0.5)
      .fromTo(q('[data-a="image"]'), { opacity: 0 }, { opacity: 1, duration: 1.5, ease: EASE.standard, ...done }, 0.58)
      .fromTo(q('[data-a="zoom"]'), { opacity: 1, scale: 1.05 }, { scale: 1, duration: 1.5, ease: EASE.standard, ...done }, 0.58)
      .fromTo(q('[data-a="cta"]'), { opacity: 0, y: 12, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: DUR.base, stagger: STAGGER, ...done }, 0.95);
  });

  return (
    <section ref={root} className="relative overflow-hidden bg-deep-grid hero-ground text-white">
      <div data-intro={intro}>
        {/* Image: full-bleed behind the copy on phones (dimmed), the right ~60% of the frame on desktop */}
        <div data-a="image" className="absolute inset-0 overflow-hidden lg:left-[34%]">
          {/* The entrance zoom scales this inner layer, not the clipping box above: a scaled box moves its
              own clip edge across fractional pixels, which Chrome paints as a thin light seam. */}
          <div data-a="zoom" className="absolute inset-0">
            <div className="absolute -inset-3" style={depth(-6, -4)}>
              <SceneImg
                name="cta-desert"
                eager
                fetchPriority="high"
                sizes="(min-width: 1024px) 66vw, 100vw"
                alt="Row of Hithium battery storage cabinets on a concrete pad under a low sun"
                className="h-full w-full object-cover object-[62%_50%]"
              />
            </div>
            <div aria-hidden="true" className="absolute inset-0 bg-deep-grid/70 lg:bg-transparent lg:bg-gradient-to-r lg:from-deep-grid lg:via-deep-grid/55 lg:to-deep-grid/5" />
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-deep-grid/90 to-transparent" />
          </div>
        </div>

        <div className="relative flex min-h-[min(46rem,calc(100svh-4rem))] container-site flex-col justify-center py-20 lg:py-24">
          {/* The h1 is the eyebrow line ("Become a BESS Distributor in India": what the page offers, its
              search focus); it looks as the eyebrow always has. The tagline below is a separate line, not
              part of the heading, in the same display type as before. */}
          <h1 data-a="eyebrow" className="flex items-center gap-3 eyebrow text-label">
            <span aria-hidden="true" className="h-px w-8 bg-accent/70" />
            Become a BESS Distributor in India
          </h1>
          <p className="mt-5 text-display font-semibold">
            <span data-a="line1" className="block">
              Build More.
            </span>
            {/* Keeps the lines' words apart in the text; between block lines it renders nothing. */}
            {" "}
            <span data-a="line2" className="block text-accent">
              Store Smarter.
            </span>
          </p>
          <p data-a="desc" className="mt-6 max-w-lg text-body text-paper/80">
            Become a BESS distributor with NexEra PowerTech, an authorised partner for TCL and Hithium battery storage. We work with
            EPCs, solar distributors and electrical contractors, and we appoint distributors all over India. You get
            design, commissioning, training and after-sales support, so you can add BESS to your projects without building
            a supply chain from scratch.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <span data-a="cta" className="inline-block">
              <MagneticButton to="#apply" onClick={scrollToId("apply")} arrow>
                Become a Partner
              </MagneticButton>
            </span>
            <span data-a="cta" className="inline-block">
              <MagneticButton to="/contact" variant="outline" arrow>
                Talk to NexEra PowerTech
              </MagneticButton>
            </span>
            {/* One filled button per section: the third action is a text link. */}
            <span data-a="cta" className="inline-block">
              <Link
                to="/how-it-works"
                className="group/how hit-area inline-flex min-h-11 items-center gap-1.5 text-button font-semibold text-accent hover:text-white focus-visible:text-white"
              >
                See how the partnership works
                <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform duration-fast group-hover/how:translate-x-1 group-focus-visible/how:translate-x-1" />
              </Link>
            </span>
          </div>
        </div>

        <p className="absolute bottom-4 right-6 hidden text-micro tracking-[0.14em] text-paper/60 lg:block">
          <span className="uppercase">Hithium</span> outdoor storage cabinets · technology partner imagery
        </p>
      </div>
    </section>
  );
}
