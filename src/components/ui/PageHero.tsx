import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type Crumb = { label: string; href?: string };

type Props = {
  eyebrow?: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  breadcrumbs?: Crumb[];
  actions?: React.ReactNode;
  align?: "left" | "center";
  className?: string;
};

export function PageHero({
  eyebrow,
  title,
  subtitle,
  breadcrumbs,
  actions,
  align = "center",
  className,
}: Props) {
  return (
    <section className={cn("hero-stage relative overflow-hidden text-cream", className)}>
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full bg-[#ec9c59]/20 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-[#8f3e01]/40 blur-3xl"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#ec9c59]/60 to-transparent" />

      <div
        className={cn(
          "container-page relative py-14 sm:py-20",
          align === "center" ? "text-center" : "text-left",
        )}
      >
        {breadcrumbs && breadcrumbs.length > 0 ? (
          <nav
            aria-label="Breadcrumb"
            className={cn(
              "mb-6 inline-flex flex-wrap items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-[10px] uppercase tracking-[0.16em] text-cream/60 backdrop-blur-md",
              align === "center" && "justify-center",
            )}
          >
            {breadcrumbs.map((crumb, index) => {
              const last = index === breadcrumbs.length - 1;
              return (
                <span key={`${crumb.label}-${index}`} className="flex items-center gap-1.5">
                  {index > 0 ? <ChevronRight size={11} className="text-cream/30" /> : null}
                  {crumb.href && !last ? (
                    <Link href={crumb.href} className="transition hover:text-gold-light">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className={last ? "text-cream/85" : undefined}>{crumb.label}</span>
                  )}
                </span>
              );
            })}
          </nav>
        ) : null}

        <div className={cn(align === "center" && "mx-auto max-w-3xl")}>
          {eyebrow ? (
            <div
              className={cn(
                "mb-4 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.26em] text-gold-light",
                align === "center" && "justify-center",
              )}
            >
              <span className="bead !h-1.5 !w-1.5" />
              {eyebrow}
            </div>
          ) : null}
          <h1 className="serif text-4xl leading-[1.02] tracking-tight sm:text-5xl lg:text-[3.4rem]">
            {title}
          </h1>
          {subtitle ? (
            <p
              className={cn(
                "mt-5 text-sm leading-relaxed text-cream/70 sm:text-base",
                align === "center" ? "mx-auto max-w-xl" : "max-w-2xl",
              )}
            >
              {subtitle}
            </p>
          ) : null}
          {actions ? (
            <div
              className={cn(
                "mt-8 flex flex-wrap gap-3",
                align === "center" && "justify-center",
              )}
            >
              {actions}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
