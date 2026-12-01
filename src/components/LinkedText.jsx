import { Link } from "react-router-dom";

const BASE = "font-semibold text-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2";

/**
 * A text with the first appearance of each link's words as that link (internal `to` or a plain `href`);
 * the words themselves never change. `dark`: on a dark ground (white on hover). `raised`: inside a card
 * with a stretched link, so the words' own link sits above it.
 */
export default function LinkedText({ text, links, dark = false, raised = false }) {
  if (!links) return text;
  const className = `${BASE} ${dark ? "hover:text-white focus-visible:text-white" : "hover:text-link focus-visible:text-link"} ${raised ? "relative z-10" : ""}`.trim();
  let parts = [text];
  links.forEach((l, n) => {
    const at = parts.findIndex((p) => typeof p === "string" && p.includes(l.text));
    if (at < 0) return;
    const p = parts[at];
    const i = p.indexOf(l.text);
    const link = l.to ? (
      <Link key={n} to={l.to} className={className}>
        {l.text}
      </Link>
    ) : (
      <a key={n} href={l.href} className={className}>
        {l.text}
      </a>
    );
    parts = [...parts.slice(0, at), p.slice(0, i), link, p.slice(i + l.text.length), ...parts.slice(at + 1)];
  });
  return parts;
}
