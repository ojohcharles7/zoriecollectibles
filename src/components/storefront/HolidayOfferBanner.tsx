"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Gift, Sparkles } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";

// End of the holiday sale: 23rd December 2026, 23:59:59 WAT (UTC+1)
const SALE_END_MS = new Date("2026-12-23T23:59:59+01:00").getTime();

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  ended: boolean;
}

function getTimeLeft(now: number): TimeLeft {
  const diff = SALE_END_MS - now;
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, ended: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    ended: false,
  };
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}

// Shared treatment so the promo badge and the CTA button read as one set.
const OFFER_PILL =
  "relative inline-flex items-center gap-2 rounded-full border border-white/35 bg-gradient-to-r from-[#a94e08] via-[#d97b2c] to-[#ec9c59] px-5 py-2.5 text-sm font-bold uppercase tracking-[0.16em] text-[#1a0a04] ring-1 ring-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_0_22px_rgba(236,156,89,0.65),0_0_48px_rgba(236,156,89,0.3),0_10px_28px_-10px_rgba(236,156,89,0.8)] sm:text-base";

export function HolidayOfferBanner() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    const update = () => setTimeLeft(getTimeLeft(Date.now()));
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  const units = [
    { label: "Days", value: timeLeft ? pad(timeLeft.days) : "--" },
    { label: "Hours", value: timeLeft ? pad(timeLeft.hours) : "--" },
    { label: "Mins", value: timeLeft ? pad(timeLeft.minutes) : "--" },
    { label: "Secs", value: timeLeft ? pad(timeLeft.seconds) : "--" },
  ];

  return (
    <section className="py-10 sm:py-14">
      <Container>
        <Reveal>
          <div className="relative overflow-hidden rounded-[28px] border border-gold/30 bg-[#140a05] text-cream shadow-[0_28px_70px_-34px_rgba(54,22,8,0.65)]">
            <div className="relative h-24 w-full overflow-hidden border-b border-gold/30 bg-white sm:h-32 md:h-40">
              <Image
                src="/images/img21.jpeg"
                alt="Christmas pine garland with golden bells and candy canes"
                fill
                sizes="(min-width: 1280px) 1200px, 100vw"
                className="object-cover object-top"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#140a05]/35 to-transparent"
              />
            </div>

            <div className="relative px-6 py-8 sm:px-10 sm:py-10 lg:px-12 lg:py-12">
              <div
                aria-hidden
                className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#ec9c59]/15 blur-3xl"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-[#a94e08]/20 blur-3xl"
              />

              <div className="relative grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12">
                <div>
                  <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-gold-light/30 bg-white/[0.06] px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.22em] text-gold-light backdrop-blur-md">
                    <Sparkles size={12} />
                    <span>Zorie Collectibles</span>
                    <span className="text-cream/40">·</span>
                    <span>Special Holiday Offer</span>
                  </div>

                  <h2 className="serif mt-4 text-3xl leading-[1.08] sm:text-5xl">
                    Christmas{" "}
                    <span className="copper-text italic">Discount Sales</span>
                  </h2>

                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-cream/75 sm:text-base">
                    Make this season brighter with special deals on your favorite items.
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-3.5">
                    <span className="relative inline-flex">
                      <span
                        aria-hidden
                        className="pointer-events-none absolute -inset-2 rounded-full bg-[#ec9c59]/40 blur-md motion-safe:animate-ping motion-safe:[animation-duration:2.8s]"
                      />
                      <span
                        aria-hidden
                        className="pointer-events-none absolute -inset-3 rounded-full bg-[#ec9c59]/25 blur-lg motion-safe:animate-ping motion-safe:[animation-delay:1.2s] motion-safe:[animation-duration:2.8s]"
                      />
                      <span
                        aria-hidden
                        className="pointer-events-none absolute -inset-1 rounded-full bg-gradient-to-r from-[#ffd9ad] via-[#ec9c59] to-[#ffb066] opacity-80 blur-md animate-pulse"
                      />
                      <span className={OFFER_PILL}>
                        <Gift size={17} />
                        Up to 5% Off
                      </span>
                    </span>
                    <span className="rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-xs tracking-wide text-cream/85">
                      From 3rd December to 23rd December
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/15 bg-white/[0.05] p-5 backdrop-blur-md sm:p-6">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-gold-light">
                    <span>{timeLeft?.ended ? "Holiday Offer Ended" : "Offer Ends In"}</span>
                    <span className="h-1.5 w-1.5 rounded-full bg-gold-light animate-pulse" />
                  </div>

                  <div className="mt-4 grid grid-cols-4 gap-2.5 sm:gap-3">
                    {units.map(({ label, value }) => (
                      <div
                        key={label}
                        className="rounded-xl border border-white/10 bg-[#0d0603]/75 px-2 py-3 text-center shadow-inner"
                      >
                        <div className="serif tabular-nums text-2xl font-medium leading-none text-gold-light sm:text-3xl">
                          {value}
                        </div>
                        <div className="mt-1.5 text-[9px] uppercase tracking-[0.18em] text-cream/60">
                          {label}
                        </div>
                      </div>
                    ))}
                  </div>

                  <Link
                    href="/shop"
                    className={`btn mt-5 w-full justify-center transition-transform duration-300 hover:-translate-y-0.5 hover:brightness-105 ${OFFER_PILL}`}
                  >
                    Shop Now <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
