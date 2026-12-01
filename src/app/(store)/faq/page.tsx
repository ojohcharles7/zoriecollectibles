import type { Metadata } from "next";
import Link from "next/link";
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
              <details className="group rounded-2xl border border-edge bg-surface px-5 py-4 open:border-gold/50">
                <summary className="serif flex cursor-pointer items-center justify-between gap-4 text-lg">
                  {faq.q}
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-edge-soft text-gold transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="pt-3 pr-8 text-sm leading-relaxed text-muted-strong">{faq.a}</p>
              </details>
            </Reveal>
          ))}
        </div>
        <div className="surface-card mt-12 flex flex-col items-center px-6 py-10 text-center">
          <p className="serif text-xl text-forest-ink">Still have questions?</p>
          <p className="mt-1.5 text-sm text-muted-strong">
            We&apos;re happy to help you choose the right piece.
          </p>
          <Link href="/contact" className="btn btn-forest mt-5">
            Contact Us
          </Link>
        </div>
      </Container>
    </>
  );
}
