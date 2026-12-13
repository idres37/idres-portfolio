"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Autoplay muted showreel, injected only after load and only when it makes
 * sense (no reduced motion, no data-saver, not on very slow connections).
 * The server-rendered poster image stays underneath → great LCP.
 */
export function HeroVideo({ src }: { src: string }) {
  const [ok, setOk] = useState(false);
  const [ready, setReady] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!src) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || conn?.saveData || /2g/.test(conn?.effectiveType ?? "")) return;
    const start = () => setOk(true);
    if (document.readyState === "complete") setTimeout(start, 300);
    else window.addEventListener("load", () => setTimeout(start, 300), { once: true });
  }, [src]);

  if (!ok) return null;
  return (
    <video
      ref={ref}
      src={src}
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      aria-hidden="true"
      onCanPlay={() => setReady(true)}
      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
    />
  );
}
