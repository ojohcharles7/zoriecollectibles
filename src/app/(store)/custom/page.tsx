import type { Metadata } from "next";
import Link from "next/link";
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
        <div className="mb-9 grid gap-4 sm:grid-cols-3">
          {[
            ["1", "Choose a piece", "Pick any piece marked as customizable."],
            ["2", "Add your word", "Up to 14 characters, confirmed before production."],
            ["3", "We handcraft it", "Made to order and shipped in 2–4 days."],
          ].map(([step, title, body]) => (
            <div key={step} className="flex gap-3 rounded-2xl border border-edge bg-surface p-5">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-forest-dark text-xs text-cream">
                {step}
              </span>
              <div>
                <div className="serif text-lg leading-tight text-forest-ink">{title}</div>
                <p className="mt-1 text-xs leading-relaxed text-muted-strong">{body}</p>
              </div>
            </div>
          ))}
        </div>

        {customizable.length ? (
          <div className="grid grid-cols-2 gap-5 sm:gap-7 md:grid-cols-4">
            {customizable.map((product, index) => (
              <Reveal key={product.id} delay={(index % 4) * 60}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="surface-card py-20 text-center">
            <p className="serif text-2xl text-forest-ink">Custom pieces are coming soon</p>
            <p className="mt-2 text-sm text-muted-strong">
              Message us and we&apos;ll create something just for you.
            </p>
            <Link href="/contact" className="btn btn-forest btn-sm mt-6">
              Contact us
            </Link>
          </div>
        )}
      </Container>
    </>
  );
}
