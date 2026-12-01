"use client";

import { ArrowUp } from "lucide-react";

export function BackToTop() {
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="group inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-cream/55 transition hover:text-gold-light"
      aria-label="Back to top"
    >
      Back to top
      <span className="grid h-6 w-6 place-items-center rounded-full border border-cream/20 transition group-hover:border-gold group-hover:text-gold-light">
        <ArrowUp size={11} />
      </span>
    </button>
  );
}
