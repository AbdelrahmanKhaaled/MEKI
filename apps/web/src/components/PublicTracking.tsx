"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { initializeAds } from "@/lib/donation-tracking";
import { trackClick, trackPageView } from "@/lib/ga4";

export function PublicTracking() {
  const path = usePathname();
  useEffect(() => {
    initializeAds();
    window.mekiPagePixels?.(path);
    trackPageView(path); // GA4: no-op without a valid NEXT_PUBLIC_GA4_MEASUREMENT_ID; one page_view per distinct path
  }, [path]);
  useEffect(() => {
    // Outbound booking / donation / sponsorship links carry data-ga-* attributes; a click is recorded, never a purchase or donation.
    const onClick = (e: MouseEvent) => trackClick(e.target, window.location.pathname);
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return <Script src="/tracking.js" strategy="afterInteractive" />;
}
