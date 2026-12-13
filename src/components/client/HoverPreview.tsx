"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const QUERY = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
function subscribe(cb: () => void) {
  const mq = matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
function canPreview() {
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return matchMedia(QUERY).matches && !conn?.saveData;
}

/**
 * Muted looping preview that loads only on hover/focus (desktop) — never on
 * touch devices or with reduced motion / data-saver, to keep mobile fast.
 */
export function HoverPreview({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const enabled = useSyncExternalStore(subscribe, canPreview, () => false);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const card = ref.current?.closest("a");
    if (!card || !enabled) return;
    const on = () => setActive(true);
    const off = () => setActive(false);
    card.addEventListener("mouseenter", on);
    card.addEventListener("mouseleave", off);
    card.addEventListener("focus", on);
    card.addEventListener("blur", off);
    return () => {
      card.removeEventListener("mouseenter", on);
      card.removeEventListener("mouseleave", off);
      card.removeEventListener("focus", on);
      card.removeEventListener("blur", off);
    };
  }, [enabled]);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (active) {
      if (!v.src) v.src = src;
      v.play().catch(() => {});
    } else v.pause();
  }, [active, src]);

  if (!enabled) return <video ref={ref} hidden aria-hidden="true" />;
  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${active ? "opacity-100" : "opacity-0"}`}
    />
  );
}
