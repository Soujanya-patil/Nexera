import { useEffect, useRef } from "react";
import { useBottomClaim } from "../../lib/floatingBottom";
import { Link } from "react-router-dom";
import { ArrowRight, GitCompareArrows, X } from "lucide-react";
import { COMPARE_FIELDS, applicationLabel, getProduct, partnerOf } from "../../data/products";

export const MAX_COMPARE = 3;

/**
 * Fixed tray listing the systems picked for comparison; opens the comparison dialog. While shown it
 * claims its height at the bottom of the viewport, so the call-back widget sits above it.
 */
export function CompareTray({ ids, onRemove, onClear, onOpen }) {
  const products = ids.map(getProduct);
  const tray = useRef(null);
  useBottomClaim("catalogue-compare", tray, ids.length > 0);
  return (
    <div
      ref={tray}
      className={`fixed inset-x-0 bottom-0 z-40 px-4 pb-4 transition-[transform,opacity] duration-fast ease-standard sm:px-6 ${
        ids.length ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
      }`}
      aria-hidden={!ids.length}
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 rounded-card border border-white/10 bg-forest/95 px-4 py-3 text-white shadow-float backdrop-blur sm:flex-nowrap sm:px-5">
        <p className="hidden shrink-0 eyebrow text-paper/70 md:block">Compare</p>
        <ul className="flex min-w-0 flex-1 flex-wrap gap-2">
          {products.map((p) => (
            <li key={p.id} className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-white/10 py-1 pl-3 pr-1 text-micro">
              <span className="truncate">
                {partnerOf(p.partner).name} {p.name}
              </span>
              <button
                type="button"
                onClick={() => onRemove(p.id)}
                tabIndex={ids.length ? 0 : -1}
                aria-label={`Remove ${p.name} from comparison`}
                className="grid h-5 w-5 place-items-center rounded-full text-paper/70 hover:bg-white/15 focus-visible:bg-white/15 hover:text-white focus-visible:text-white"
              >
                <X aria-hidden="true" className="h-3 w-3" />
              </button>
            </li>
          ))}
          {ids.length < 2 && <li className="self-center text-micro text-paper/60">Select at least one more system</li>}
        </ul>
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" onClick={onClear} tabIndex={ids.length ? 0 : -1} className="rounded-full px-3 py-2 text-micro text-paper/70 hover:text-white focus-visible:text-white">
            Clear
          </button>
          <button
            type="button"
            onClick={onOpen}
            disabled={ids.length < 2}
            tabIndex={ids.length ? 0 : -1}
            className="group/cmp btn-motion inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-4 py-2 text-micro font-semibold uppercase tracking-[0.08em] text-on-accent hover:bg-accent-hover focus-visible:bg-accent-hover active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <GitCompareArrows aria-hidden="true" className="h-4 w-4" />
            Compare {ids.length} {ids.length === 1 ? "system" : "systems"}
            <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 transition-transform duration-fast group-hover/cmp:translate-x-1 group-focus-visible/cmp:translate-x-1 group-focus-within/cmp:translate-x-1" />
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Side-by-side comparison of the selected systems. Rows appear only for fields at least one of them
 * has; a dash means the partner's documentation doesn't state that value (it is never estimated).
 */
export function CompareDialog({ ids, open, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const products = ids.map(getProduct);
  const rows = [
    { id: "partner", label: "Technology partner", get: (p) => partnerOf(p.partner).name },
    { id: "application", label: "Application", get: (p) => p.applications.map(applicationLabel).join(", ") },
    ...COMPARE_FIELDS.map((f) => ({ ...f, get: (p) => p.compare?.[f.id] })),
  ].filter((r) => products.some((p) => r.get(p)));

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="compare-title"
      className="m-auto max-h-[88svh] w-[min(64rem,calc(100vw-2rem))] overflow-hidden rounded-card bg-white p-0 text-ink shadow-float backdrop:bg-deep-grid/70 backdrop:backdrop-blur-sm"
    >
      <div className="flex max-h-[88svh] flex-col">
        <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-6">
          <h2 id="compare-title" className="text-h4 font-semibold">
            Compare systems
          </h2>
          <button type="button" onClick={onClose} aria-label="Close comparison" className="grid h-9 w-9 place-items-center rounded-full text-copy hover:bg-ice focus-visible:bg-ice hover:text-ink focus-visible:text-ink">
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>
        <div data-lenis-prevent className="overflow-auto">
          <table className="w-full min-w-[36rem] table-fixed border-collapse text-left text-small">
            <thead>
              <tr>
                <th scope="col" className="w-36 px-5 py-4 align-bottom sm:w-44 eyebrow text-muted sm:px-6">
                  <span className="sr-only">Specification</span>
                </th>
                {products.map((p) => (
                  <th key={p.id} scope="col" className="px-4 py-4 align-bottom font-normal">
                    <div className="relative mb-3 aspect-[4/3] w-full max-w-[11rem] overflow-hidden rounded-control bg-ice">
                      <img
                        src={p.image}
                        width={p.imageSize[0]}
                        height={p.imageSize[1]}
                        loading="lazy"
                        decoding="async"
                        // The product's own description (its name is also printed below, so it is not read twice).
                        alt={p.imageAlt}
                        aria-hidden="true"
                        className={`absolute inset-0 m-auto object-contain ${p.imageFallback ? "h-[18%] w-[50%] opacity-80" : "h-[80%] w-[80%]"}`}
                      />
                    </div>
                    <p className="eyebrow text-muted">{partnerOf(p.partner).name}</p>
                    <p className="mt-0.5 font-semibold text-ink">{p.name}</p>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-line">
                  <th scope="row" className="px-5 py-3 eyebrow text-muted sm:px-6">
                    {r.label}
                  </th>
                  {products.map((p) => (
                    <td key={p.id} className="px-4 py-3 text-ink">
                      {r.get(p) || <span className="text-copy/60" aria-label="Not stated">—</span>}
                    </td>
                  ))}
                </tr>
              ))}
              <tr className="border-t border-line">
                <td className="px-5 py-4 sm:px-6" />
                {products.map((p) => (
                  <td key={p.id} className="px-4 py-4">
                    <Link to={`/products/${p.id}`} onClick={onClose} className="inline-flex items-center gap-1.5 text-button font-semibold text-accent hover:text-link focus-visible:text-link">
                      View product <ArrowRight aria-hidden="true" className="h-4 w-4" />
                    </Link>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
        <p className="border-t border-line px-5 py-3 text-micro text-copy sm:px-6">
          — means the value isn't stated in the manufacturer's documentation available to us. Ask NexEra PowerTech for full specifications.
        </p>
      </div>
    </dialog>
  );
}
