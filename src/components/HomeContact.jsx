import { useEffect, useId, useRef, useState } from "react";
import { LEGAL_REVIEW } from "../lib/legal";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, BadgeCheck, GraduationCap, Ruler } from "lucide-react";
import { useScrollReveal } from "../lib/scrollReveal";
import { onceInView } from "../lib/inview";
import { jumpTo } from "../lib/lenis";
import { isFirstLoad } from "../lib/firstLoad";
import { CONTACT_EMAIL, CONTACT_PHONE, FORM_INTERESTS, LIMITS, MIN_FILL_MS, STATES, afterPress, fieldError, sendEnquiry, telHref, validateEnquiry } from "../lib/enquiry";
import { trackLead } from "../lib/analytics";
import { ADDRESS, BRANCH_ADDRESS } from "../data/business";
import { STAGGER } from "../lib/tokens";

// The phone bar's WhatsApp chat (MobileBar), from the same number.
const WHATSAPP = `https://wa.me/${(CONTACT_PHONE || "").replace(/\D/g, "")}?text=Hi%20NexEra%20PowerTech%2C%20I%27m%20interested%20in%20battery%20storage`;

const TRUST = [
  { icon: BadgeCheck, text: "Authorised partner for TCL and Hithium." },
  { icon: Ruler, text: "Design, sizing and commissioning support." },
  { icon: GraduationCap, text: "Installer training. Our Kalaburagi training centre opens in 2027." },
];
const EMPTY = { name: "", mobile: "", email: "", company: "", city: "", state: "", interest: "", requirement: "", message: "", website: "" };
// The fields, in the form's order (the director's Final Copy; /contact has the same set). State (required)
// feeds Zoho CRM's territory assignment.
const FIELDS = ["name", "mobile", "email", "company", "city", "state", "interest", "requirement", "message"];

/** A parameter from #contact?… (first) or ?… */
function param(search, hash, key) {
  const fromHash = hash.startsWith("#contact?") ? new URLSearchParams(hash.slice("#contact?".length)).get(key) : null;
  return fromHash ?? new URLSearchParams(search).get(key);
}
/** ?interest=ci or #contact?interest=ci → "ci" (only the form's own values). */
function interestFrom(search, hash) {
  const v = param(search, hash, "interest");
  return FORM_INTERESTS.some((i) => i.id === v) ? v : "";
}
/**
 * #contact?doc=TCL BlueArk W10 (&kind=brochure) — the /resources document cards — → the message
 * "Please send me the datasheet for TCL BlueArk W10." (or "brochure"); "" without a doc.
 */
function docRequestFrom(search, hash) {
  const doc = (param(search, hash, "doc") ?? "").replace(/[\x00-\x1F\x7F]+/g, " ").trim().slice(0, 120);
  if (!doc) return "";
  const kind = param(search, hash, "kind") === "brochure" ? "brochure" : "datasheet";
  return `Please send me the ${kind} for ${doc}.`;
}

/**
 * Homepage contact section (id="contact"): the page's last section before the footer, replacing the
 * old closing band (HomeCta stays in the codebase, unmounted). Dark, in the hero's palette: the pitch
 * and trust lines on the left, the enquiry form on the right (stacked on phones).
 *
 * The hero's "Contact Us" links here (#contact). /#contact?interest=ci or /?interest=ci#contact
 * preselects the interest (home, ci, utility, distributor) and lands on the section; &doc=<product>
 * (and &kind=brochure) — the /resources document cards — pre-fills an editable message asking for
 * that product's datasheet (or brochure).
 *
 * The form validates on blur and on submit (errors under each field, announced politely), sends through
 * the shared helper (lib/enquiry → /api/contact.php), shows a spinner while sending, then a thank-you
 * panel with a check mark that draws itself; on failure it keeps every value and shows an error (with
 * the phone / email only when they are configured). Reveals once, like the other sections; the form
 * card rises in with a soft border glow. Reduced motion: static.
 */
export default function HomeContact() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const root = useRef(null);
  const card = useRef(null);
  const form = useRef(null);
  const reveal = useScrollReveal(root);
  const { search, hash } = useLocation();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | done | error
  const [firstName, setFirstName] = useState("");
  const started = useRef(0);
  const askedFor = useRef("");

  // Preselect from the URL, and land on the section for the #contact?… form (not an element id), and
  // for a plain #contact reached from another page (this section is in the homepage's second chunk,
  // so it may not exist yet when the router looks for it; a direct load is left to the browser).
  // Arriving from another page, the page above can still be settling as it renders (sections
  // hydrate, images decode), so the landing is checked again a few times and corrected if it drifted.
  useEffect(() => {
    const pre = interestFrom(search, hash);
    if (pre) setValues((v) => ({ ...v, interest: pre }));
    // A document request pre-fills the message, and an untouched pre-fill follows the URL (cleared by a
    // link without one) — never over what the visitor has written.
    const ask = docRequestFrom(search, hash);
    const prev = askedFor.current;
    if (ask || prev) setValues((v) => (v.message === "" || v.message === prev ? { ...v, message: ask } : v));
    askedFor.current = ask;
    if (!hash.startsWith("#contact?") && !(hash === "#contact" && !isFirstLoad())) return;
    const el = root.current;
    const land = () => el && Math.abs(el.getBoundingClientRect().top - 64) > 2 && jumpTo(el.getBoundingClientRect().top + window.scrollY - 64);
    const raf = requestAnimationFrame(land);
    const timers = [150, 450, 900, 1600].map((ms) => setTimeout(land, ms));
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
    };
  }, [search, hash]);

  // The form card's soft border glow, once, as it arrives.
  useEffect(() => {
    const el = card.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return onceInView(el, { enter: () => (el.dataset.glow = "on"), show: () => (el.dataset.glow = "on") });
  }, []);

  const begin = () => (started.current ||= Date.now());
  const set = (k) => (e) => {
    const v = e.target.value;
    setValues((s) => ({ ...s, [k]: k === "message" ? v.slice(0, LIMITS.message) : v }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: fieldError(k, v) || undefined }));
  };
  const blur = (k) => () => {
    const e = fieldError(k, values[k]);
    afterPress(() => setErrors((er) => ({ ...er, [k]: e || undefined })));
  };

  /** Focuses the first field with an error (in the form's order); whether there was one. */
  const focusFirst = (er) => {
    const firstBad = FIELDS.find((k) => er[k]);
    if (!firstBad) return false;
    const target = firstBad === "interest" ? form.current.querySelector('input[name="interest"]') : form.current.querySelector(`#${uid}-${firstBad}`);
    target?.focus();
    return true;
  };

  const submit = async (e) => {
    e.preventDefault();
    begin();
    const er = validateEnquiry(values, undefined, FIELDS);
    setErrors(er);
    if (focusFirst(er)) return;
    setStatus("sending");
    // Never sooner than the API's minimum fill time.
    const wait = MIN_FILL_MS - (Date.now() - started.current);
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    const res = await sendEnquiry({ ...values, startedAt: started.current });
    if (res.ok) trackLead("full", { interest: values.interest });
    if (res.ok) {
      setFirstName(values.name.trim().split(/\s+/)[0]);
      setValues(EMPTY);
      setStatus("done");
    } else if (res.fields) {
      // The API's own field errors (should it ever disagree with the page) go under their fields.
      setErrors(res.fields);
      setStatus("idle");
      focusFirst(res.fields);
    } else setStatus("error");
  };
  const again = () => {
    started.current = 0;
    setErrors({});
    setStatus("idle");
    requestAnimationFrame(() => form.current?.querySelector(`#${uid}-name`)?.focus());
  };

  const input = "mt-2 block w-full rounded-control border border-white/15 bg-white/[0.04] px-4 py-3 text-body text-white placeholder:text-paper/40 transition-colors focus-visible:border-transparent focus-visible:outline-2 focus-visible:outline-accent aria-[invalid=true]:border-[#ffb0a3]";
  const label = "block text-small font-medium text-paper/90";
  const err = (k) => (
    <p id={`${uid}-${k}-err`} aria-live="polite" className="mt-1.5 min-h-0 text-small text-[#ffb0a3]">
      {errors[k] || ""}
    </p>
  );
  const field = (k, text, { type = "text", required, autoComplete, inputMode } = {}) => (
    <div>
      <label htmlFor={`${uid}-${k}`} className={label}>
        {text}
        {required ? <span className="text-accent"> *</span> : <span className="text-label"> (optional)</span>}
      </label>
      <input
        id={`${uid}-${k}`}
        name={k}
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        required={required}
        maxLength={LIMITS[k]}
        value={values[k]}
        onChange={set(k)}
        onBlur={blur(k)}
        aria-invalid={!!errors[k] || undefined}
        aria-describedby={`${uid}-${k}-err`}
        className={input}
      />
      {err(k)}
    </div>
  );

  return (
    <section ref={root} id="contact" data-sr-state={reveal} aria-labelledby={`${uid}-title`} className="relative scroll-mt-16 overflow-hidden bg-forest text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(60% 60% at 85% 20%, color-mix(in srgb, var(--accent) 10%, transparent), transparent 70%), radial-gradient(50% 60% at 0% 100%, color-mix(in srgb, var(--accent) 7%, transparent), transparent 70%)" }}
      />
      <div className="relative container-site grid gap-12 py-section lg:grid-cols-12 lg:gap-16">
        {/* Left: the pitch */}
        <div className="lg:col-span-5">
          <p data-sr className="eyebrow text-label">
            Get in touch
          </p>
          <h2 id={`${uid}-title`} data-sr className="mt-eyebrow text-h2 font-semibold">
            Contact NexEra PowerTech
          </h2>
          <p data-sr className="mt-heading max-w-measure text-lead text-paper/80">
            Let&rsquo;s power your project
          </p>
          <ul data-sr className="mt-8 space-y-4">
            {TRUST.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3 text-paper/90">
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/20 text-white">
                  <Icon aria-hidden="true" className="h-4 w-4" strokeWidth={1.8} />
                </span>
                <span className="pt-1">{text}</span>
              </li>
            ))}
          </ul>
          {(CONTACT_PHONE || CONTACT_EMAIL) && (
            <p data-sr className="mt-8 text-paper/85">
              {CONTACT_PHONE && (
                <>
                  Prefer to talk? Call{" "}
                  <a href={telHref(CONTACT_PHONE)} className="font-semibold text-accent underline-offset-4 hover:underline focus-visible:underline">
                    {CONTACT_PHONE}
                  </a>
                  {/* WhatsApp, the same chat as the phone bar's (lib/analytics tracks wa.me clicks, with consent). */}
                  {", "}
                  <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="font-semibold text-accent underline-offset-4 hover:underline focus-visible:underline">
                    WhatsApp us<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                  {CONTACT_EMAIL ? " " : ""}
                </>
              )}
              {CONTACT_EMAIL && (
                <>
                  {CONTACT_PHONE ? "or email " : "Prefer email? Write to "}
                  <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-accent underline-offset-4 hover:underline focus-visible:underline">
                    {CONTACT_EMAIL}
                  </a>
                </>
              )}
            </p>
          )}
          {/* Head office, then the branch office, as in the footer (data/business). */}
          <address data-sr className="mt-3 max-w-md text-small not-italic text-paper/75">
            <span className="block font-semibold text-paper/90">Head office</span>
            {ADDRESS}
            <span className="mt-2 block font-semibold text-paper/90">Branch office</span>
            {BRANCH_ADDRESS}
          </address>
          {/* (A "Want to become a distributor? Explore our partner programme" line sat here; removed 2026-11-26:
              the partner programme section, with its Become a Partner link, is directly above.) */}
        </div>

        {/* Right: the form card */}
        <div className="lg:col-span-7">
          <div ref={card} data-sr className="contact-card relative rounded-card border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            {status === "done" ? (
              <div role="status" className="py-10 text-center">
                <svg aria-hidden="true" viewBox="0 0 64 64" className="contact-check mx-auto h-20 w-20" fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="32" cy="32" r="29" pathLength="1" />
                  <path d="M20 33l8 8 16-17" pathLength="1" />
                </svg>
                <p className="mx-auto mt-6 max-w-md text-h3 font-semibold text-white">
                  Thank you, {firstName}. We&rsquo;ve received your enquiry and our team will get back to you shortly.
                </p>
                <button type="button" onClick={again} className="mt-6 rounded-control text-button font-semibold text-accent underline underline-offset-4 hover:text-white focus-visible:text-white focus-visible:outline-2 focus-visible:outline-offset-4">
                  Send another enquiry
                </button>
              </div>
            ) : (
              <form method="post" ref={form} onSubmit={submit} onFocusCapture={begin} noValidate className="space-y-5">
                {/* First in the form: without JavaScript it can't be sent. */}
                <noscript><p className="app-fallback-note">Please enable JavaScript to send this form{CONTACT_PHONE ? `, or call ${CONTACT_PHONE}` : ""}.</p></noscript>
                <div className="grid gap-5 sm:grid-cols-2">
                  {field("name", "Name", { required: true, autoComplete: "name" })}
                  {field("mobile", "Mobile number", { type: "tel", required: true, autoComplete: "tel", inputMode: "tel" })}
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  {field("email", "Email", { type: "email", autoComplete: "email" })}
                  {field("company", "Company / organisation", { autoComplete: "organization" })}
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  {field("city", "City", { autoComplete: "address-level2" })}
                  <div>
                    <label htmlFor={`${uid}-state`} className={label}>
                      State<span className="text-accent"> *</span>
                    </label>
                    {/* A dark colour scheme, so the browser's own option list is dark with light text too. */}
                    <select
                      id={`${uid}-state`}
                      name="state"
                      autoComplete="address-level1"
                      required
                      value={values.state}
                      onChange={(e) => {
                        set("state")(e);
                        setErrors((er) => ({ ...er, state: fieldError("state", e.target.value) || undefined }));
                      }}
                      onBlur={blur("state")}
                      aria-invalid={!!errors.state || undefined}
                      aria-describedby={`${uid}-state-err`}
                      className={`${input} h-[calc(var(--text-body)*var(--text-body--line-height)+1.5rem+2px)] [color-scheme:dark]`}
                    >
                      <option value="">Select…</option>
                      {STATES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    {err("state")}
                  </div>
                </div>

                <fieldset>
                  <legend id={`${uid}-interest-legend`} className={label}>
                    I am interested in<span className="text-accent"> *</span>
                  </legend>
                  <div role="radiogroup" aria-labelledby={`${uid}-interest-legend`} aria-required="true" aria-invalid={!!errors.interest || undefined} aria-describedby={`${uid}-interest-err`} className="mt-2 flex flex-wrap gap-2">
                    {FORM_INTERESTS.map((it) => (
                      <label key={it.id} className="contact-chip">
                        <input
                          type="radio"
                          name="interest"
                          value={it.id}
                          checked={values.interest === it.id}
                          onChange={(e) => {
                            set("interest")(e);
                            setErrors((er) => ({ ...er, interest: undefined }));
                          }}
                          className="sr-only"
                        />
                        <span>{it.label}</span>
                      </label>
                    ))}
                  </div>
                  {err("interest")}
                </fieldset>

                {/* Free text the browser can't fill from a profile: autocomplete off (every field states one). */}
                {field("requirement", "Project size (kWh or MWh)", { autoComplete: "off" })}

                <div>
                  <div className="flex items-baseline justify-between gap-3">
                    <label htmlFor={`${uid}-message`} className={label}>
                      Message<span className="text-label"> (optional)</span>
                    </label>
                    <span id={`${uid}-count`} className="text-micro tabular-nums text-label">
                      {values.message.length} / {LIMITS.message}
                    </span>
                  </div>
                  <textarea
                    id={`${uid}-message`}
                    name="message"
                    autoComplete="off"
                    rows={4}
                    maxLength={LIMITS.message}
                    value={values.message}
                    onChange={set("message")}
                    onBlur={blur("message")}
                    aria-invalid={!!errors.message || undefined}
                    aria-describedby={`${uid}-count ${uid}-message-err`}
                    className={`${input} resize-y`}
                  />
                  {err("message")}
                </div>

                {/* Honeypot: off-screen, hidden from screen readers and out of the tab order; bots fill it. */}
                <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                  <label>
                    Website
                    <input type="text" name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={set("website")} />
                  </label>
                </div>

                {status === "error" && (
                  <p role="alert" className="rounded-control border border-[#ffb0a3]/40 bg-[#ffb0a3]/10 px-4 py-3 text-small text-white">
                    Something went wrong. Please try again, or call/email us.
                    {CONTACT_PHONE && (
                      <>
                        {" "}
                        <a href={telHref(CONTACT_PHONE)} className="font-semibold text-accent underline">
                          {CONTACT_PHONE}
                        </a>
                      </>
                    )}
                    {CONTACT_EMAIL && (
                      <>
                        {" "}
                        <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-accent underline">
                          {CONTACT_EMAIL}
                        </a>
                      </>
                    )}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  {/* The required legend and how the details are used. */}
                  <div className="space-y-1 text-micro text-paper/80">
                    <p>* required</p>
                    {LEGAL_REVIEW ? (
                <p>We use your details only to respond to your enquiry. See our Privacy Policy.</p>
              ) : (
                <p>We use your details only to respond to your enquiry. See our{" "}
                <Link to="/privacy-policy" className="link-inline font-semibold text-white">
                  Privacy Policy
                </Link>
                .</p>
              )}
                  </div>
                  <button
                    type="submit"
                    disabled={status === "sending"}
                    className="btn-motion inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-6 py-3 text-button font-semibold text-on-accent hover:bg-accent-hover focus-visible:bg-accent-hover hover:shadow-glow focus-visible:shadow-glow disabled:cursor-wait disabled:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4"
                  >
                    {status === "sending" ? (
                      <>
                        <span aria-hidden="true" className="contact-spin h-4 w-4 rounded-full border-2 border-on-accent/30 border-t-on-accent" />
                        Sending…
                      </>
                    ) : (
                      <>
                        Send enquiry
                        <ArrowRight aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
