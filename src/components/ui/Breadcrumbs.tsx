import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type Crumb = { label: string; href?: string };

export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={cn(
        "flex flex-wrap items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-muted",
        className,
      )}
    >
      {items.map((crumb, index) => {
        const last = index === items.length - 1;
        return (
          <span key={`${crumb.label}-${index}`} className="flex items-center gap-1.5">
            {index > 0 ? <ChevronRight size={11} className="text-edge" /> : null}
            {crumb.href && !last ? (
              <Link href={crumb.href} className="transition hover:text-gold">
                {crumb.label}
              </Link>
            ) : (
              <span className={last ? "text-muted-strong" : undefined}>{crumb.label}</span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
