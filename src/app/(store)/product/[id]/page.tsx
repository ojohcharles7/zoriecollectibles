import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct, getProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/storefront/ProductCard";
import { ProductDetail } from "@/components/storefront/ProductDetail";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { SITE_URL } from "@/lib/config";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) return { title: "Product not found" };
  return {
    title: product.name,
    description: product.description.slice(0, 160),
    openGraph: {
      title: product.name,
      description: product.description.slice(0, 160),
      images: [product.img],
      url: `${SITE_URL}/product/${product.id}`,
    },
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();
  const products = await getProducts();
  const related = products.filter((item) => item.cat === product.cat && item.id !== product.id).slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.img.startsWith("http") ? product.img : `${SITE_URL}${product.img}`,
    brand: { "@type": "Brand", name: "Zorie Collectibles" },
    offers: {
      "@type": "Offer",
      priceCurrency: "NGN",
      price: product.price,
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${SITE_URL}/product/${product.id}`,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Container className="relative py-8 sm:py-12">
        <Breadcrumbs
          className="mb-6"
          items={[
            { label: "Home", href: "/" },
            { label: "Shop", href: "/shop" },
            { label: product.cat, href: `/shop?cat=${encodeURIComponent(product.cat)}` },
            { label: product.name },
          ]}
        />
        <ProductDetail product={product} />
      </Container>
      {related.length > 0 ? (
        <Container className="pb-20">
          <SectionHeading
            eyebrow="Complete The Look"
            title="You May Also Like"
            action={
              <Link
                href={`/shop?cat=${encodeURIComponent(product.cat)}`}
                className="btn-ghost text-sm"
              >
                More in {product.cat}
              </Link>
            }
          />
          <div className="grid grid-cols-2 gap-5 sm:gap-7 md:grid-cols-4">
            {related.map((item, index) => (
              <Reveal key={item.id} delay={index * 60}>
                <ProductCard product={item} />
              </Reveal>
            ))}
          </div>
        </Container>
      ) : null}
    </>
  );
}
