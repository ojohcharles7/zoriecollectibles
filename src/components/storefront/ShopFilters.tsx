"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";

type Category = { name: string; count: number };

export function ShopFilters({
  categories,
  total,
  activeCat,
}: {
  categories: Category[];
  total: number;
  activeCat: string;
}) {
  const [open, setOpen] = useState(false);
  const activeFilters = activeCat !== "All" ? 1 : 0;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="chip md:hidden"
        aria-haspopup="dialog"
      >
        <SlidersHorizontal size={13} />
        Filters
        {activeFilters > 0 ? (
          <span className="grid h-4 w-4 place-items-center rounded-full bg-forest-dark text-[9px] text-cream">
            {activeFilters}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="fixed inset-0 z-[75] md:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div
            className="overlay open"
            onClick={() => setOpen(false)}
            aria-hidden
          />
          <div className="glass-strong absolute inset-x-0 bottom-0 max-h-[80dvh] overflow-y-auto rounded-t-[28px] p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <div className="eyebrow mb-1">Browse</div>
                <h2 className="serif text-2xl">Filter by category</h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid h-9 w-9 place-items-center rounded-full border border-edge bg-surface/60 text-muted-strong transition hover:border-gold hover:text-gold"
                aria-label="Close filters"
              >
                <X size={16} />
              </button>
            </div>
            <ul className="space-y-1">
              <li>
                <Link
                  href="/shop"
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center justify-between rounded-2xl px-4 py-3 text-sm transition",
                    activeCat === "All"
                      ? "bg-gradient-to-r from-[#4a2410] to-[#361608] text-cream"
                      : "text-ink hover:bg-gold-pale/60",
                  )}
                >
                  <span>All pieces</span>
                  <span className="flex items-center gap-2 text-xs opacity-80">
                    {total}
                    {activeCat === "All" ? <Check size={14} /> : null}
                  </span>
                </Link>
              </li>
              {categories.map((category) => (
                <li key={category.name}>
                  <Link
                    href={`/shop?cat=${encodeURIComponent(category.name)}`}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center justify-between rounded-2xl px-4 py-3 text-sm transition",
                      activeCat === category.name
                        ? "bg-gradient-to-r from-[#4a2410] to-[#361608] text-cream"
                        : "text-ink hover:bg-gold-pale/60",
                    )}
                  >
                    <span>{category.name}</span>
                    <span className="flex items-center gap-2 text-xs opacity-80">
                      {category.count}
                      {activeCat === category.name ? <Check size={14} /> : null}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/custom"
              onClick={() => setOpen(false)}
              className="btn btn-gold mt-5 inline-flex w-full items-center justify-center gap-2"
            >
              <Sparkles size={14} /> Customize a piece
            </Link>
          </div>
        </div>
      ) : null}
    </>
  );
}
