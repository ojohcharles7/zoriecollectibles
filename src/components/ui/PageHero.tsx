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
    <section className={cn("relative overflow-hidden bg-forest-dark text-cream", className)}>
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.22]"
        style={{
          background:
            "radial-gradient(circle at 15% 20%, var(--gold) 0, transparent 40%), radial-gradient(circle at 88% 80%, var(--gold) 0, transparent 42%)",
        }}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
      <div
        className={cn(
          "container-page relative py-12 sm:py-16",
          align === "center" ? "text-center" : "text-left",
        )}
      >
        {breadcrumbs && breadcrumbs.length > 0 ? (
          <nav
            aria-label="Breadcrumb"
            className={cn(
              "mb-6 flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-cream/55",
              align === "center" && "justify-center",
            )}
          >
            {breadcrumbs.map((crumb, index) => {
              const last = index === breadcrumbs.length - 1;
              return (
                <span key={`${crumb.label}-${index}`} className="flex items-center gap-1.5">
                  {index > 0 ? <ChevronRight size={11} className="text-cream/35" /> : null}
                  {crumb.href && !last ? (
                    <Link href={crumb.href} className="hover:text-gold-light transition">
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
                "mb-3 flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-gold-light",
                align === "center" && "justify-center",
              )}
            >
              <span className="bead !h-1.5 !w-1.5" />
              {eyebrow}
            </div>
          ) : null}
          <h1 className="serif text-4xl leading-[1.05] sm:text-5xl">{title}</h1>
          {subtitle ? (
            <p
              className={cn(
                "mt-4 text-sm leading-relaxed text-cream/75 sm:text-base",
                align === "center" ? "mx-auto max-w-xl" : "max-w-2xl",
              )}
            >
              {subtitle}
            </p>
          ) : null}
          {actions ? (
            <div
              className={cn(
                "mt-7 flex flex-wrap gap-3",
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
