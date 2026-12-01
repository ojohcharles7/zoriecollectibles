import type { Metadata } from "next";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { CATEGORIES } from "@/lib/default-products";
import { getProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/storefront/ProductCard";
import { ShopSort } from "@/components/storefront/ShopSort";
import { ShopFilters } from "@/components/storefront/ShopFilters";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Browse bracelets, necklaces, pearl and gift sets. Free Lagos delivery on orders above ₦50,000.",
};

type SearchParams = Promise<{
  cat?: string;
  q?: string;
  sort?: string;
}>;

export default async function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const products = await getProducts();
  const activeCat = params.cat || "All";
  const query = (params.q || "").toLowerCase();
  const sort = params.sort || "featured";

  const categories = Array.from(new Set([...CATEGORIES, ...products.map((p) => p.cat)]));
  const categoryCounts = categories.map((name) => ({
    name,
    count: products.filter((product) => product.cat === name).length,
  }));

  let list = products.filter((product) => {
    const matchCat = activeCat === "All" || product.cat === activeCat;
    const matchQuery =
      !query ||
      product.name.toLowerCase().includes(query) ||
      product.cat.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query);
    return matchCat && matchQuery;
  });

  if (sort === "price-asc") list = list.sort((a, b) => a.price - b.price);
  else if (sort === "price-desc") list = list.sort((a, b) => b.price - a.price);
  else if (sort === "name") list = list.sort((a, b) => a.name.localeCompare(b.name));

  function buildHref(overrides: Record<string, string | undefined>) {
    const merged: Record<string, string | undefined> = {
      cat: activeCat === "All" ? undefined : activeCat,
      q: params.q,
      sort: sort === "featured" ? undefined : sort,
      ...overrides,
    };
    const search = new URLSearchParams();
    Object.entries(merged).forEach(([key, value]) => {
      if (value) search.set(key, value);
    });
    const qs = search.toString();
    return qs ? `/shop?${qs}` : "/shop";
  }

  return (
    <>
      <PageHero
        eyebrow="Shop The Collection"
        title={activeCat === "All" ? "All Jewellery" : activeCat}
        subtitle={
          query
            ? undefined
            : "Handcrafted bracelets, necklaces and sets — thoughtfully made to be worn every day."
        }
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Shop" }]}
      />

      <Container className="py-10 sm:py-14">
        <div className="grid gap-10 md:grid-cols-[210px_1fr] lg:gap-14">
          <aside className="hidden md:block">
            <div className="sticky top-36">
              <div className="mb-4 text-[10px] uppercase tracking-[0.18em] text-muted-strong">
                Category
              </div>
              <ul className="space-y-1 text-sm">
                <li>
                  <Link
                    href={buildHref({ cat: undefined })}
                    className={
                      activeCat === "All"
                        ? "flex items-center justify-between border-l-2 border-gold pl-3 font-medium text-gold"
                        : "flex items-center justify-between border-l-2 border-transparent pl-3 text-ink transition hover:border-gold/40 hover:text-gold"
                    }
                  >
                    <span>All</span>
                    <span className="text-xs text-muted">{products.length}</span>
                  </Link>
                </li>
                {categoryCounts.map((category) => (
                  <li key={category.name}>
                    <Link
                      href={buildHref({ cat: category.name })}
                      className={
                        activeCat === category.name
                          ? "flex items-center justify-between border-l-2 border-gold pl-3 font-medium text-gold"
                          : "flex items-center justify-between border-l-2 border-transparent pl-3 text-ink transition hover:border-gold/40 hover:text-gold"
                      }
                    >
                      <span>{category.name}</span>
                      <span className="text-xs text-muted">{category.count}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="hr-gold my-6" />
              <div className="rounded-2xl border border-edge bg-surface-soft/60 p-5">
                <div className="eyebrow mb-2">Custom</div>
                <p className="serif text-lg leading-snug text-forest-ink">
                  Need something special?
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-strong">
                  Add a name or word to your own piece, handmade to order.
                </p>
                <Link href="/custom" className="btn btn-outline btn-xs mt-4">
                  Customize a piece
                </Link>
              </div>
            </div>
          </aside>

          <div className="min-w-0">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ShopFilters
                  categories={categoryCounts}
                  total={products.length}
                  activeCat={activeCat}
                />
                <div className="text-sm text-muted-strong">
                  {query ? (
                    <span>
                      Results for <b className="text-ink">“{params.q}”</b>
                    </span>
                  ) : (
                    <span>{list.length} pieces</span>
                  )}
                </div>
              </div>
              <ShopSort value={sort} />
            </div>

            {activeCat !== "All" || query ? (
              <div className="mb-6 flex flex-wrap items-center gap-2">
                <span className="text-[10px] uppercase tracking-[0.16em] text-muted">Filters</span>
                {activeCat !== "All" ? (
                  <Link href={buildHref({ cat: undefined })} className="chip !py-1 !text-[10px]">
                    {activeCat}
                    <X size={11} />
                  </Link>
                ) : null}
                {params.q ? (
                  <Link href={buildHref({ q: undefined })} className="chip !py-1 !text-[10px]">
                    “{params.q}”
                    <X size={11} />
                  </Link>
                ) : null}
                <Link href="/shop" className="text-[11px] text-muted underline underline-offset-2">
                  Clear all
                </Link>
              </div>
            ) : null}

            {list.length ? (
              <div className="grid grid-cols-2 gap-5 sm:gap-7 lg:grid-cols-3">
                {list.map((product, index) => (
                  <Reveal key={product.id} delay={(index % 6) * 50}>
                    <ProductCard product={product} />
                  </Reveal>
                ))}
              </div>
            ) : (
              <div className="surface-card flex flex-col items-center px-6 py-20 text-center">
                <span className="mb-5 grid h-16 w-16 place-items-center rounded-full bg-gold-pale text-gold">
                  <Search size={24} />
                </span>
                <h2 className="serif text-2xl text-forest-ink">No pieces found</h2>
                <p className="mt-2 max-w-sm text-sm text-muted-strong">
                  Try a different search or browse the full collection.
                </p>
                <Link href="/shop" className="btn btn-forest btn-sm mt-6">
                  View all pieces
                </Link>
              </div>
            )}
          </div>
        </div>
      </Container>
    </>
  );
}
