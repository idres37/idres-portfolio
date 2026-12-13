"use client";

import { track, type EventName } from "@/lib/analytics";

/** Wraps any link/button and records a privacy-friendly analytics event on click. */
export function TrackClick({
  event,
  props,
  children,
  className,
}: {
  event: EventName;
  props?: Record<string, string | number | boolean>;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className} onClickCapture={() => track(event, props)}>
      {children}
    </div>
  );
}
