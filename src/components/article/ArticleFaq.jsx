import { toggleDetails } from "../../lib/accordion";
import LinkedText from "../LinkedText";

/**
 * The article's FAQ: one card per question (a native <details>, so it works without JavaScript; every
 * answer stays in the page, word for word the FAQPage data). Opening and closing animate the height
 * smoothly, the "+" turns into a "×", and the open card gets a soft green glow. The questions rise in
 * one after another as the section arrives (the page's reveal, data-rv). The first starts open.
 * An item's `links` only turn words of its answer into links.
 */
export default function ArticleFaq({ id, title, items, tone = "ice" }) {
  return (
    // tone="none": no background of its own (a page that shifts its sections' tone itself, /resources)
    <section id={id} aria-labelledby={`${id}-title`} className={`${tone === "ice" ? "scroll-mt-24 bg-paper" : "scroll-mt-32"} py-section`}>
      <div className="container-site">
        <div data-rv="h2">
          <svg aria-hidden="true" className="article-h2-line" viewBox="0 0 64 4" preserveAspectRatio="none">
            <line x1="1" y1="2" x2="63" y2="2" />
          </svg>
          <h2 id={`${id}-title`} className="article-h2 max-w-3xl text-h2 font-semibold text-ink">
            {title}
          </h2>
        </div>
        <div className="mt-10 max-w-3xl space-y-3">
          {items.map(({ q, a, links }, i) => (
            <details key={q} data-rv="text" className="article-faq group/faq rounded-card border border-line bg-white" open={i === 0 || undefined}>
              <summary
                onClick={toggleDetails}
                className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-card px-5 py-4 focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-6 [&::-webkit-details-marker]:hidden"
              >
                <h3 className="font-semibold text-ink">{q}</h3>
                <span aria-hidden="true" className="article-faq-icon grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-accent">
                  <span />
                  <span />
                </span>
              </summary>
              <p className="px-5 pb-5 text-body text-copy sm:px-6">
                <LinkedText text={a} links={links} />
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
