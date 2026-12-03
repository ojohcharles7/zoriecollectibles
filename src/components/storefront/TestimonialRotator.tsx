"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { TESTIMONIALS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function TestimonialRotator() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setIndex((value) => (value + 1) % TESTIMONIALS.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [paused]);

  const testimonial = TESTIMONIALS[index];

  return (
    <div
      className="relative mx-auto max-w-2xl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="glass relative overflow-hidden rounded-[28px] px-6 py-9 sm:px-12 sm:py-11">
        <Quote
          aria-hidden
          size={88}
          className="pointer-events-none absolute -right-2 -top-3 text-gold/10"
          strokeWidth={1}
        />
        <div className="mb-5 flex justify-center gap-1 text-gold" aria-hidden>
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} size={14} fill="currentColor" />
          ))}
        </div>
        <blockquote
          aria-live="polite"
          className="serif min-h-[6.5rem] text-center text-2xl italic leading-snug text-forest-ink sm:min-h-[5.5rem] sm:text-3xl"
        >
          &quot;{testimonial.quote}&quot;
        </blockquote>
        <div className="mt-4 text-center text-[11px] uppercase tracking-[0.22em] text-muted">
          — {testimonial.name}
        </div>

        <div className="mt-7 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => setIndex((value) => (value - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)}
            className="grid h-10 w-10 place-items-center rounded-full border border-edge bg-surface/60 text-muted-strong transition hover:-translate-y-0.5 hover:border-gold hover:text-gold"
            aria-label="Previous testimonial"
          >
            <ChevronLeft size={16} />
          </button>
          <div className="flex items-center gap-2">
            {TESTIMONIALS.map((item, dot) => (
              <button
                key={item.name}
                type="button"
                onClick={() => setIndex(dot)}
                aria-label={`Show testimonial from ${item.name}`}
                aria-current={dot === index}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  dot === index
                    ? "w-7 bg-gradient-to-r from-[#f8c99c] to-[#d17c33]"
                    : "w-1.5 bg-edge hover:bg-gold-light",
                )}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => setIndex((value) => (value + 1) % TESTIMONIALS.length)}
            className="grid h-10 w-10 place-items-center rounded-full border border-edge bg-surface/60 text-muted-strong transition hover:-translate-y-0.5 hover:border-gold hover:text-gold"
            aria-label="Next testimonial"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
