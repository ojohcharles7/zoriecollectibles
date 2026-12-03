import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { PROMO } from "@/lib/config";
import { isHolidaySale } from "@/lib/holiday";
import { Container } from "@/components/ui/Container";

const TRUST = [
  { icon: Sparkles, label: "Premium Quality" },
  { icon: ShieldCheck, label: "Safe & Secure" },
  { icon: Truck, label: "Fast Shipping" },
] as const;

export function PromoBanner() {
  if (!isHolidaySale()) return null;

  return (
    <section className="relative overflow-hidden border-y border-gold-light/20 bg-forest-dark text-cream">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.2]"
        aria-hidden
        style={{
          background:
            "radial-gradient(circle at 12% 18%, var(--gold) 0, transparent 42%), radial-gradient(circle at 88% 82%, var(--gold) 0, transparent 40%)",
        }}
      />
      <div
        className="pointer-events-none absolute -left-20 -top-20 h-56 w-56 rounded-full border border-gold/20"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-24 -right-16 h-64 w-64 rounded-full border border-gold/20"
        aria-hidden
      />

      <Container className="relative py-14 sm:py-16">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-gold-light/40 bg-black/15 px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-gold-light backdrop-blur sm:text-[11px]">
            <span className="bead !h-1 !w-1" />
            Zorie Collectibles — Special Holiday Offer
            <span className="bead !h-1 !w-1" />
          </div>

          <h2 className="serif text-4xl leading-tight sm:text-5xl">
            Christmas <span className="italic text-gold-light">Discount Sales</span>
          </h2>
          <p className="mx-auto mt-4 max-w-md leading-relaxed text-cream/80">
            Make this season brighter with special deals on your favorite items.
          </p>

          <div className="mt-8 flex flex-col items-center gap-1">
            <span className="text-[11px] font-medium uppercase tracking-[0.28em] text-cream/70">
              Up to
            </span>
            <span className="serif text-6xl leading-none text-gold-light sm:text-7xl">
              {PROMO.pct}% Off
            </span>
            <span className="mt-4 text-[11px] uppercase tracking-[0.18em] text-cream/70">
              From {PROMO.startLabel} to {PROMO.endLabel}
            </span>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            <span className="text-[11px] uppercase tracking-[0.16em] text-cream/70">
              Use code
            </span>
            <span className="rounded-md border border-dashed border-gold-light/60 bg-black/20 px-3 py-1 font-semibold tracking-[0.16em] text-gold-light">
              {PROMO.code}
            </span>
          </div>

          <div className="mt-8 flex justify-center">
            <Link href="/shop" className="btn btn-gold btn-lg">
              Shop the Sale <ArrowRight size={16} />
            </Link>
          </div>

          <div className="mt-9 grid grid-cols-3 gap-4 border-t border-cream/15 pt-6">
            {TRUST.map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center justify-center gap-2">
                <Icon size={15} className="shrink-0 text-gold-light" />
                <span className="text-[10px] uppercase tracking-[0.12em] text-cream/65">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
