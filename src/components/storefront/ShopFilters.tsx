"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, SlidersHorizontal, X } from "lucide-react";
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
          <span className="grid h-4 w-4 place-items-center rounded-full bg-gold text-[9px] text-white">
            {activeFilters}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="fixed inset-0 z-[75] md:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="absolute inset-0 bg-forest-dark/50" onClick={() => setOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[80dvh] overflow-y-auto rounded-t-3xl bg-surface p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="serif text-2xl">Filter by category</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid h-8 w-8 place-items-center rounded-full border border-edge text-muted-strong"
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
                    "flex items-center justify-between rounded-xl px-4 py-3 text-sm transition",
                    activeCat === "All" ? "bg-gold-pale text-forest-ink" : "hover:bg-surface-soft",
                  )}
                >
                  <span>All pieces</span>
                  <span className="flex items-center gap-2 text-xs text-muted">
                    {total}
                    {activeCat === "All" ? <Check size={14} className="text-gold" /> : null}
                  </span>
                </Link>
              </li>
              {categories.map((category) => (
                <li key={category.name}>
                  <Link
                    href={`/shop?cat=${encodeURIComponent(category.name)}`}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center justify-between rounded-xl px-4 py-3 text-sm transition",
                      activeCat === category.name
                        ? "bg-gold-pale text-forest-ink"
                        : "hover:bg-surface-soft",
                    )}
                  >
                    <span>{category.name}</span>
                    <span className="flex items-center gap-2 text-xs text-muted">
                      {category.count}
                      {activeCat === category.name ? (
                        <Check size={14} className="text-gold" />
                      ) : null}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/custom"
              onClick={() => setOpen(false)}
              className="btn btn-forest mt-5 w-full"
            >
              Customize a piece
            </Link>
          </div>
        </div>
      ) : null}
    </>
  );
}
