"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Copy,
  Gift,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Truck,
} from "lucide-react";
import { PROMO } from "@/lib/config";
import { isHolidaySale } from "@/lib/holiday";
import { useHydrated } from "@/lib/use-hydrated";
import { Container } from "@/components/ui/Container";

const TRUST = [
  { icon: Sparkles, label: "Premium Quality" },
  { icon: ShieldCheck, label: "Safe & Secure" },
  { icon: Truck, label: "Fast Shipping" },
] as const;

const SNOWFLAKES = [
  { className: "left-[7%] top-[12%] h-9 w-9", delay: "0s" },
  { className: "right-[9%] top-[8%] h-7 w-7", delay: "0.8s" },
  { className: "left-[15%] bottom-[14%] h-8 w-8", delay: "1.6s" },
  { className: "right-[17%] bottom-[18%] h-10 w-10", delay: "2.2s" },
  { className: "left-[45%] top-[5%] h-5 w-5", delay: "1.2s" },
] as const;

function saleEnd(): Date {
  const end = new Date();
  end.setMonth(11); // December
  end.setDate(23);
  end.setHours(23, 59, 59, 999);
  return end;
}

function useCountdown(target: Date) {
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    const tick = () => setRemaining(target.getTime() - Date.now());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target.getTime()]);

  const total = Math.max(0, remaining);
  return {
    days: Math.floor(total / 86_400_000),
    hours: Math.floor((total / 3_600_000) % 24),
    minutes: Math.floor((total / 60_000) % 60),
    seconds: Math.floor((total / 1_000) % 60),
  };
}

export function PromoBanner() {
  const hydrated = useHydrated();
  const [copied, setCopied] = useState(false);
  const { days, hours, minutes, seconds } = useCountdown(saleEnd());

  if (!isHolidaySale()) return null;

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(PROMO.code);
      setCopied(true);
      toast.success(`Code ${PROMO.code} copied to clipboard`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy — please type it manually");
    }
  }

  const clock = [
    { value: days, label: "Days" },
    { value: hours, label: "Hours" },
    { value: minutes, label: "Minutes" },
    { value: seconds, label: "Seconds" },
  ];

  return (
    <section className="relative overflow-hidden border-y border-gold-light/20 bg-forest-dark text-cream">
      <Image
        src="/images/promo-bg.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover object-center brightness-[1.2] saturate-[1.35]"
      />
      <div className="absolute inset-0 bg-forest-dark/55" aria-hidden />
      <div
        className="absolute inset-0 mix-blend-screen"
        aria-hidden
        style={{
          background:
            "radial-gradient(circle at 50% 24%, rgba(216,188,114,0.32) 0, rgba(216,188,114,0.1) 42%, transparent 72%), radial-gradient(circle at 50% 110%, rgba(184,145,47,0.18) 0, transparent 55%)",
        }}
      />
      <div
        className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/40"
        aria-hidden
      />
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        {SNOWFLAKES.map((flake, index) => (
          <Snowflake
            key={index}
            strokeWidth={1}
            className={`absolute ${flake.className} animate-pulse text-gold-light/25`}
            style={{ animationDelay: flake.delay }}
          />
        ))}
      </div>

      <Container className="relative py-14 sm:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-gold-light/40 bg-black/15 px-5 py-2 text-[10px] font-medium uppercase tracking-[0.22em] text-gold-light backdrop-blur sm:text-[11px]">
            <Sparkles size={13} className="text-gold-light" />
            Zorie Collectibles — Special Holiday Offer
            <Sparkles size={13} className="text-gold-light" />
          </div>

          <h2 className="serif text-[2.6rem] leading-[1.04] sm:text-6xl">
            Christmas{" "}
            <span className="bg-gradient-to-r from-[#f6edcd] via-[#d8bc72] to-[#b8912f] bg-clip-text italic text-transparent">
              Discount Sales
            </span>
          </h2>
          <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-cream/80">
            Make this season brighter with special deals on your favorite items.
          </p>

          <div className="relative mx-auto mt-9 grid h-40 w-40 place-items-center">
            <div className="absolute inset-0 rounded-full bg-gold/20 blur-2xl" aria-hidden />
            <div className="relative grid h-full w-full place-items-center rounded-full border border-gold-light/60 bg-forest-dark/70 shadow-[0_0_0_6px_rgba(184,145,47,0.12),0_24px_60px_-20px_rgba(184,145,47,0.55)] backdrop-blur">
              <div className="absolute inset-2 rounded-full border border-dashed border-gold-light/35" aria-hidden />
              <div className="text-center">
                <div className="text-[10px] font-medium uppercase tracking-[0.3em] text-cream/70">
                  Up to
                </div>
                <div className="serif text-5xl leading-none text-gold-light">{PROMO.pct}%</div>
                <div className="text-[10px] font-medium uppercase tracking-[0.3em] text-cream/70">
                  Off
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-center gap-2 text-[11px] uppercase tracking-[0.18em] text-cream/70">
            <CalendarDays size={13} className="text-gold-light" />
            From {PROMO.startLabel} to {PROMO.endLabel}
          </div>

          <div className="mt-8">
            <div className="mb-2.5 text-[10px] uppercase tracking-[0.24em] text-cream/55">
              Offer ends in
            </div>
            <div className="mx-auto grid max-w-sm grid-cols-4 gap-2.5">
              {clock.map((unit) => (
                <div
                  key={unit.label}
                  className="rounded-xl border border-cream/15 bg-black/20 px-1 py-3 backdrop-blur"
                >
                  <div className="serif text-2xl leading-none tabular-nums text-gold-light sm:text-3xl">
                    {hydrated ? String(unit.value).padStart(2, "0") : "––"}
                  </div>
                  <div className="mt-1 text-[8px] uppercase tracking-[0.18em] text-cream/55 sm:text-[9px]">
                    {unit.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-7 flex justify-center">
            <div className="flex items-center gap-3 rounded-xl border border-dashed border-gold-light/50 bg-black/20 py-2 pl-4 pr-2 backdrop-blur">
              <Gift size={16} className="shrink-0 text-gold-light" />
              <div className="text-left">
                <div className="text-[9px] uppercase tracking-[0.2em] text-cream/55">Use code</div>
                <div className="font-semibold tracking-[0.14em] text-gold-light">{PROMO.code}</div>
              </div>
              <button
                type="button"
                onClick={copyCode}
                aria-label="Copy discount code"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gold-light/40 text-gold-light transition hover:bg-gold-light/15"
              >
                {copied ? <Check size={15} /> : <Copy size={15} />}
              </button>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/shop" className="btn btn-gold btn-lg">
              Shop the Sale <ArrowRight size={16} />
            </Link>
            <Link href="/custom" className="btn btn-outline-cream btn-lg">
              Design Yours
            </Link>
          </div>

          <div className="mx-auto mt-10 grid max-w-md grid-cols-3 gap-3 border-t border-cream/15 pt-7">
            {TRUST.map(({ icon: Icon, label }) => (
              <div key={label} className="flex flex-col items-center gap-2">
                <span className="grid h-9 w-9 place-items-center rounded-full border border-gold-light/40 bg-black/15 text-gold-light">
                  <Icon size={15} />
                </span>
                <span className="text-[9px] uppercase tracking-[0.14em] text-cream/65 sm:text-[10px]">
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
