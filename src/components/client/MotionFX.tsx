"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Desktop-only pointer effects (mouse/trackpad, motion allowed):
 *  - [data-cursor="label"]: a round badge with the label follows the pointer (project images)
 *  - [data-magnetic]: buttons lean gently toward the pointer
 * Touch screens and reduced-motion users get the normal cursor and buttons.
 */
export function MotionFX() {
  const pathname = usePathname();

  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const root = document.documentElement;
    root.classList.add("has-cursor-fx");
    const badge = document.createElement("div");
    badge.className = "cursor-badge";
    badge.setAttribute("aria-hidden", "true");
    document.body.appendChild(badge);

    let x = 0, y = 0, bx = 0, by = 0, raf = 0, shown = false;
    let magnet: HTMLElement | null = null;

    const loop = () => {
      bx += (x - bx) * 0.22;
      by += (y - by) * 0.22;
      badge.style.transform = `translate3d(${bx}px, ${by}px, 0) translate(-50%, -50%)`;
      raf = shown || Math.abs(x - bx) + Math.abs(y - by) > 0.5 ? requestAnimationFrame(loop) : 0;
    };

    const releaseMagnet = () => {
      if (magnet) magnet.style.translate = "";
      magnet = null;
    };

    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const target = e.target instanceof Element ? e.target : null;

      const zone = target?.closest<HTMLElement>("[data-cursor]");
      if (zone) {
        if (!shown) {
          bx = x;
          by = y;
        }
        badge.textContent = zone.dataset.cursor ?? "";
        badge.classList.add("is-on");
        shown = true;
      } else if (shown) {
        badge.classList.remove("is-on");
        shown = false;
      }
      if (!raf) raf = requestAnimationFrame(loop);

      const m = target?.closest<HTMLElement>("[data-magnetic]") ?? null;
      if (m !== magnet) releaseMagnet();
      if (m) {
        magnet = m;
        const r = m.getBoundingClientRect();
        const dx = Math.max(-1, Math.min(1, (x - (r.left + r.width / 2)) / (r.width / 2)));
        const dy = Math.max(-1, Math.min(1, (y - (r.top + r.height / 2)) / (r.height / 2)));
        m.style.translate = `${(dx * 7).toFixed(1)}px ${(dy * 5).toFixed(1)}px`;
      }
    };
    const onLeave = () => {
      badge.classList.remove("is-on");
      shown = false;
      releaseMagnet();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      cancelAnimationFrame(raf);
      releaseMagnet();
      badge.remove();
      root.classList.remove("has-cursor-fx");
    };
  }, []);

  // After navigating, hide the badge until the pointer moves over a new target.
  useEffect(() => {
    document.querySelector(".cursor-badge")?.classList.remove("is-on");
  }, [pathname]);

  return null;
}
