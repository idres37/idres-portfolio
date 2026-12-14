"use client";

import { useEffect, useRef } from "react";

const pad = (n: number) => String(n).padStart(2, "0");

/** 25 fps timecode: HH:MM:SS:FF */
function timecode(frames: number) {
  const f = frames % 25;
  const s = Math.floor(frames / 25);
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(f)}`;
}

/**
 * Camera viewfinder over the hero portrait: focus brackets that lock on,
 * a blinking REC dot and a running timecode. Purely decorative (aria-hidden).
 */
export function HeroViewfinder() {
  const tc = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = tc.current;
    if (!el) return;
    let id = 0;
    let base = performance.now();
    let offset = 0;
    const tick = () => {
      el.textContent = timecode(offset + Math.floor((performance.now() - base) / 40));
    };
    const start = () => {
      if (!id) {
        base = performance.now();
        id = window.setInterval(tick, 40);
      }
    };
    const stop = () => {
      if (id) {
        offset += Math.floor((performance.now() - base) / 40);
        clearInterval(id);
        id = 0;
      }
    };
    // Start once the brackets have locked; pause while off-screen or in a background tab.
    const delay = window.setTimeout(start, 1500);
    const io = new IntersectionObserver(([e]) => (e.isIntersecting && !document.hidden ? start() : stop()));
    io.observe(el);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);
    return () => {
      clearTimeout(delay);
      stop();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div aria-hidden="true" className="viewfinder pointer-events-none absolute inset-4 z-[1] select-none sm:inset-6">
      <span className="vf-corner vf-tl" />
      <span className="vf-corner vf-tr" />
      <span className="vf-corner vf-bl" />
      <span className="vf-corner vf-br" />
      <div className="vf-hud absolute inset-x-3 top-3 flex items-center justify-between font-mono text-[10px] tracking-[0.12em] text-fg sm:text-[11px]" dir="ltr">
        <span className="vf-pill flex items-center gap-1.5">
          <span className="rec-dot inline-block h-2 w-2 rounded-full bg-[#e5484d]" />
          REC <span ref={tc} className="tabular-nums">00:00:00:00</span>
        </span>
        <span className="vf-pill">4K · 25p</span>
      </div>
      {/* Opposite the "available" card: page start side (right in Arabic, left in English). */}
      <div className="vf-hud absolute start-3 bottom-3 hidden font-mono text-[11px] tracking-[0.12em] text-fg sm:block">
        <span className="vf-pill" dir="ltr">
          ISO 400 · f/2.8 · 1/50
        </span>
      </div>
    </div>
  );
}
