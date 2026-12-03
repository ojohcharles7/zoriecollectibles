import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle, Plus, Sparkles } from "lucide-react";
import { FAQS } from "@/lib/constants";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Frequently asked questions about Zorie Collectibles.",
};

export default function FaqPage() {
  return (
    <>
      <PageHero
        eyebrow="Help"
        title="Frequently Asked Questions"
        subtitle="Everything you need to know about ordering, delivery and caring for your pieces."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "FAQ" }]}
      />
      <Container className="max-w-3xl py-14 sm:py-16">
        <div className="space-y-3">
          {FAQS.map((faq, index) => (
            <Reveal key={faq.q} delay={index * 40}>
              <details className="glass group rounded-[22px] px-5 py-4 transition open:border-gold/40 open:shadow-[0_24px_60px_-40px_rgba(236,156,89,0.6)]">
                <summary className="serif flex cursor-pointer items-center justify-between gap-4 text-lg text-forest-ink">
                  {faq.q}
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-gold/30 bg-gold-pale/50 text-gold transition duration-300 group-open:rotate-45 group-open:bg-gradient-to-br group-open:from-[#f8c99c] group-open:to-[#d17c33] group-open:text-[#361608]">
                    <Plus size={14} />
                  </span>
                </summary>
                <p className="pt-3 pr-8 text-sm leading-relaxed text-muted-strong">{faq.a}</p>
              </details>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-12">
          <div className="glass-soft relative overflow-hidden rounded-[28px] px-6 py-10 text-center">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-14 -top-16 h-40 w-40 rounded-full bg-gold/20 blur-3xl"
            />
            <span className="icon-tile mx-auto mb-4">
              <MessageCircle size={18} />
            </span>
            <p className="serif text-2xl text-forest-ink">Still have questions?</p>
            <p className="mx-auto mt-1.5 max-w-sm text-sm text-muted-strong">
              We&apos;re happy to help you choose the right piece.
            </p>
            <Link href="/contact" className="btn btn-gold mt-6 inline-flex items-center gap-2">
              <Sparkles size={14} /> Contact us
            </Link>
          </div>
        </Reveal>
      </Container>
    </>
  );
}
