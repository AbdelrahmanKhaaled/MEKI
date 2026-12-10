"use client";

import { useState } from "react";
import s from "./thank-you.module.css";

/**
 * "Share MEKI": opens the device's share sheet (Web Share API) for the MEKI website home page of this locale — never this
 * confirmation page. Falls back to copying the link; if neither works, says so. Records no analytics and no conversion.
 */
export function ShareButton({ locale, label, title, text, copied, failed }: { locale: string; label: string; title: string; text: string; copied: string; failed: string }) {
  const [status, setStatus] = useState("");
  async function share() {
    const url = `${window.location.origin}/${locale}`;
    setStatus("");
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title, text, url });
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setStatus(copied);
        return;
      }
      setStatus(failed);
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return; // the person closed the share sheet
      try {
        await navigator.clipboard.writeText(url);
        setStatus(copied);
      } catch {
        setStatus(failed);
      }
    }
  }
  return (
    <>
      <button type="button" className={`${s.btn} ${s.solid}`} onClick={share}>
        {label}
      </button>
      <p role="status" aria-live="polite" className={s.status}>
        {status}
      </p>
    </>
  );
}
