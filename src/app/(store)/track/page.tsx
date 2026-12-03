import type { Metadata } from "next";
import Link from "next/link";
import { PackageSearch, ShieldCheck, Truck } from "lucide-react";
import { TrackOrderForm } from "@/components/forms/TrackOrderForm";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "Track Order",
  description: "Track your Zorie Collectibles order.",
};

const HINTS = [
  { icon: PackageSearch, label: "Find your number", body: "It starts with ZC- and is in your confirmation email." },
  { icon: Truck, label: "Live status", body: "See payment, crafting and delivery progress in one place." },
  { icon: ShieldCheck, label: "Private", body: "We match the order to the email used at checkout." },
];

export default function TrackPage() {
  return (
    <>
      <PageHero
        eyebrow="Order Status"
        title="Track Your Order"
        subtitle="Enter the order number and the email you used at checkout to see the latest update."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Track Order" }]}
      />
      <Container className="max-w-xl py-14">
        <Reveal>
          <div className="glass relative overflow-hidden rounded-[28px] p-6 sm:p-8">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-gold/20 blur-3xl"
            />
            <div className="mb-6 flex items-center gap-3">
              <span className="icon-tile">
                <PackageSearch size={18} />
              </span>
              <div>
                <div className="eyebrow">Order lookup</div>
                <h2 className="serif text-xl leading-tight">Let&apos;s find your piece</h2>
              </div>
            </div>
            <TrackOrderForm />
          </div>
        </Reveal>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {HINTS.map(({ icon: Icon, label, body }, index) => (
            <Reveal key={label} delay={index * 60}>
              <div className="glass-soft h-full rounded-2xl p-4">
                <Icon size={15} className="text-gold" />
                <div className="mt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-forest-ink">
                  {label}
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-muted-strong">{body}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <p className="mt-6 text-center text-xs text-muted">
          Signed in?{" "}
          <Link href="/account" className="text-gold underline underline-offset-2">
            View my orders
          </Link>
        </p>
      </Container>
    </>
  );
}
