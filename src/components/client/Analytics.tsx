"use client";

import Script from "next/script";
import { analyticsConfig } from "@/lib/analytics";

/** Loads Plausible or Umami (if configured) after the page is idle — no cookies. */
export function Analytics() {
  const { plausibleDomain, plausibleSrc, umamiId, umamiSrc } = analyticsConfig;
  if (plausibleDomain) {
    return (
      <>
        <Script id="plausible-queue" strategy="afterInteractive">
          {`window.plausible=window.plausible||function(){(window.plausible.q=window.plausible.q||[]).push(arguments)}`}
        </Script>
        <Script src={plausibleSrc} data-domain={plausibleDomain} strategy="lazyOnload" />
      </>
    );
  }
  if (umamiId) return <Script src={umamiSrc} data-website-id={umamiId} strategy="lazyOnload" />;
  return null;
}
