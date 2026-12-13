"use client";

import { useSyncExternalStore } from "react";
import type { WhatsAppContext } from "@/lib/whatsapp";

/** Tiny global store: pages publish what the visitor is viewing; the floating button reads it. */
let current: WhatsAppContext = { type: "general" };
const listeners = new Set<() => void>();

export function setWhatsAppContext(ctx: WhatsAppContext) {
  current = ctx;
  listeners.forEach((l) => l());
}

export function useWhatsAppContext() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => current,
    () => current,
  );
}
