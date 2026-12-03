import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, PenLine, Sparkles } from "lucide-react";
import { getProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/storefront/ProductCard";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Customized Pieces",
  description: "Add a name or word to your own bead bracelet, handmade to order.",
};

export default async function CustomPage() {
  const products = await getProducts();
  const customizable = products.filter((product) => product.customizable);

  return (
    <>
      <PageHero
        eyebrow="Made For You"
        title="Customized Pieces"
        subtitle="Choose a customizable piece, tell us your name or word at checkout, and we'll hand-bead it just for you."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Customize" }]}
        actions={
          <Link href="/contact" className="btn btn-outline-cream">
            Ask a question
          </Link>
        }
      />
      <Container className="py-14 sm:py-16">
        <div className="mb-10 grid gap-4 sm:grid-cols-3">
          {[
            ["1", "Choose a piece", "Pick any piece marked as customizable."],
            ["2", "Add your word", "Up to 14 characters, confirmed before production."],
            ["3", "We handcraft it", "Made to order and shipped in 2–4 days."],
          ].map(([step, title, body], index) => (
            <Reveal key={step} delay={index * 70}>
              <div className="glass flex h-full gap-3.5 rounded-[24px] p-5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#f8c99c] to-[#d17c33] text-xs font-semibold text-[#361608] shadow-sm">
                  {step}
                </span>
                <div>
                  <div className="serif text-lg leading-tight text-forest-ink">{title}</div>
                  <p className="mt-1 text-xs leading-relaxed text-muted-strong">{body}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="mb-10">
          <div className="glass-soft flex flex-col items-start justify-between gap-4 rounded-[24px] px-5 py-4 sm:flex-row sm:items-center">
            <p className="flex items-center gap-2.5 text-sm text-muted-strong">
              <span className="icon-tile !h-9 !w-9 !rounded-xl">
                <PenLine size={15} />
              </span>
              Every personalised piece is checked with you before it is made.
            </p>
            <span className="flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold-pale/50 px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] text-forest-ink">
              <Sparkles size={12} className="text-gold" /> Hand-beaded to order
            </span>
          </div>
        </Reveal>

        {customizable.length ? (
          <div className="grid grid-cols-2 gap-5 sm:gap-7 md:grid-cols-4">
            {customizable.map((product, index) => (
              <Reveal key={product.id} delay={(index % 4) * 60}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="glass rounded-[28px] px-6 py-20 text-center">
            <span className="icon-tile mx-auto mb-5 !h-16 !w-16 !rounded-2xl">
              <Sparkles size={24} />
            </span>
            <p className="serif text-2xl text-forest-ink">Custom pieces are coming soon</p>
            <p className="mt-2 text-sm text-muted-strong">
              Message us and we&apos;ll create something just for you.
            </p>
            <Link href="/contact" className="btn btn-gold btn-sm mt-6 inline-flex items-center gap-2">
              Contact us <ArrowRight size={13} />
            </Link>
          </div>
        )}
      </Container>
    </>
  );
}
