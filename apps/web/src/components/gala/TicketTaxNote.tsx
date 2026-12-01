import { TICKET_TAX_NOTE } from "@/content/gala";

/** Supporting disclosure shown directly beneath ticket-booking buttons (MEKI, 1 Dec 2026). Verbatim legal wording; `tone` picks contrast for dark / light sections. */
export function TicketTaxNote({ tone = "light", className = "" }: { tone?: "light" | "dark"; className?: string }) {
  return (
    <p
      lang="en"
      dir="ltr"
      data-testid="ticket-tax-note"
      className={`ticket-tax-note border-s-2 ps-3 text-sm font-bold leading-snug ${tone === "dark" ? "border-harvest-gold text-glow" : "border-harvest-gold text-gold-text"} ${className}`}
    >
      {TICKET_TAX_NOTE}
    </p>
  );
}
