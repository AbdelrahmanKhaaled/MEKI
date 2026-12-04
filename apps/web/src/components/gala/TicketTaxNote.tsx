/** Supporting disclosure shown directly beneath ticket-booking buttons (MEKI, 1 Dec 2026). Verbatim legal wording; `tone` picks contrast for dark / light sections. */
export function TicketTaxNote({ text, tone = "light", className = "", label }: { text: string; tone?: "light" | "dark"; className?: string; label?: string }) {
  const ar = /[؀-ۿ]/.test(text);
  return (
    <p
      lang={ar ? "ar" : "en"}
      dir={ar ? "rtl" : "ltr"}
      data-testid="ticket-tax-note"
      className={`ticket-tax-note border-s-2 ps-3 text-sm font-bold leading-snug ${tone === "dark" ? "border-harvest-gold text-glow" : "border-harvest-gold text-gold-text"} ${className}`}
    >
      {label && <span className="me-1 font-extrabold">{label}:</span>} {text}
    </p>
  );
}
