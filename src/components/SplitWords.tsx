import { Fragment } from "react";

/**
 * Splits a heading into words that rise from behind a mask.
 * Words (not letters) so Arabic letter joining is never broken.
 * - inside `.words-intro`: plays on page load
 * - inside `.reveal`: plays when scrolled into view
 * Without JS or with reduced motion the text is simply shown.
 */
export function SplitWords({ text, start = 0, step = 70 }: { text: string; start?: number; step?: number }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="word">
            <span className="word-inner" style={{ ["--w-delay" as string]: `${start + i * step}ms` }}>
              {w}
            </span>
          </span>
          {i < words.length - 1 && " "}
        </Fragment>
      ))}
    </>
  );
}
