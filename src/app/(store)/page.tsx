import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Gem,
  Heart,
  PenLine,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { getProducts } from "@/lib/catalog";
import { getStoreSettings } from "@/lib/settings";
import { PromoBanner } from "@/components/storefront/PromoBanner";
import { ProductCard } from "@/components/storefront/ProductCard";
import { TestimonialRotator } from "@/components/storefront/TestimonialRotator";
import { Poinsettia, HollySprig } from "@/components/storefront/ChristmasFlorals";
import { ChristmasTree } from "@/components/storefront/ChristmasTree";
import { isChristmasSeason } from "@/lib/holiday";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { SITE_URL, STORE } from "@/lib/config";

export const revalidate = 60;

const GEMSTONES = [
  ["Tiger's Eye", "#B9822F"],
  ["Onyx", "#1C1C1C"],
  ["Hematite", "#6B7076"],
  ["Agate", "#3A3F6B"],
  ["Malachite", "#2F7A4F"],
  ["Lava Stone", "#33312F"],
  ["Pearl", "#F2ECE2"],
  ["Wood", "#8B5E34"],
] as const;

const VALUES: { icon: typeof Sparkles; title: string; body: string }[] = [
  { icon: Sparkles, title: "Handpicked Materials", body: "Genuine gemstones, freshwater pearls and quality findings, chosen piece by piece." },
  { icon: Heart, title: "Made With Care", body: "Every bracelet and necklace is assembled and finished by hand, not mass produced." },
  { icon: PenLine, title: "Personal Touch", body: "From custom names to gift wrapping, we treat every order like it matters — because it does." },
  { icon: ShieldCheck, title: "Honest Pricing", body: "Luxury detailing at prices that respect your budget, with no compromise on quality." },
];

const HERO_TRUST: { icon: typeof Sparkles; label: string }[] = [
  { icon: Sparkles, label: "Handmade" },
  { icon: Truck, label: "Nationwide" },
  { icon: ShieldCheck, label: "Quality assured" },
];

export default async function HomePage() {
  const products = await getProducts();
  const settings = await getStoreSettings();
  const christmas = isChristmasSeason();
  const featured = products.slice(0, 4);
  const arrivals = products.filter((p) => p.tags.includes("new")).slice(0, 8);
  const bestsellers = products.filter((p) => p.tags.includes("bestseller")).slice(0, 8);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "JewelryStore",
    name: STORE.name,
    description:
      "Handcrafted bead jewellery, gemstone bracelets and customized name pieces from Nigeria.",
    email: STORE.email,
    telephone: settings.phone,
    url: SITE_URL,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address,
      addressCountry: "NG",
    },
    sameAs: [STORE.instagram, STORE.facebook, STORE.twitter, STORE.tiktok],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="relative overflow-hidden bg-forest-dark text-cream">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.2]"
          style={{
            background:
              "radial-gradient(circle at 18% 25%, var(--gold) 0, transparent 42%), radial-gradient(circle at 86% 72%, var(--gold) 0, transparent 40%)",
          }}
        />
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-gold/20"
          aria-hidden
        />
        {christmas ? (
          <ChristmasTree className="tree-sway pointer-events-none absolute -bottom-10 -left-4 z-0 h-44 w-auto opacity-90 sm:-bottom-12 sm:-left-7 sm:h-60 lg:h-64" />
        ) : null}
        <Container className="relative grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-2 lg:gap-16 lg:py-24">
          <div className="relative">
            {christmas ? (
              <>
                <HollySprig className="pointer-events-none absolute -top-8 -left-6 h-16 w-auto -rotate-12 sm:-left-7 sm:h-20" />
                <Poinsettia className="pointer-events-none absolute -top-10 -right-2 h-24 w-24 rotate-12 sm:-right-4 sm:h-28 sm:w-28" />
              </>
            ) : null}
            <div className="mb-6 flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-cream/65">
              <span className="bead" />
              <span className="bead bg-cream" />
              <span className="bead" />
              <span className="ml-1">Handcrafted Bead Jewellery</span>
            </div>
            <h1 className="serif text-[2.75rem] leading-[1.04] sm:text-6xl lg:text-[4.25rem]">
              Jewellery That
              <br />
              <span className="italic text-gold-light">Tells Your Story.</span>
            </h1>
            <p className="mt-6 max-w-md leading-relaxed text-cream/80">
              Welcome to Zorie Collectibles, where beauty meets meaning. Carefully curated
              bead jewellery and unique accessories, crafted with quality, simplicity and
              individuality in mind.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="btn btn-gold btn-lg">
                Shop Now
              </Link>
              <Link href="/custom" className="btn btn-outline-cream btn-lg">
                Design Yours
              </Link>
            </div>
            <div className="mt-9 grid grid-cols-3 gap-4 border-t border-cream/15 pt-6">
              {HERO_TRUST.map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-2">
                  <Icon size={15} className="text-gold-light" />
                  <span className="text-[10px] uppercase tracking-[0.12em] text-cream/65">
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div
              className="absolute -inset-3 hidden rounded-[2.2rem] border border-gold/25 sm:block"
              aria-hidden
            />
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.8rem] border border-gold-light/40 shadow-2xl">
              <Image
                src="/images/hero.jpg"
                alt="Zorie Collectibles handcrafted jewellery"
                fill
                priority
                sizes="(min-width: 1024px) 40vw, (min-width: 768px) 46vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-dark/45 via-transparent to-transparent" />
            </div>
            <div className="absolute -bottom-5 left-3 rounded-2xl bg-cream px-5 py-4 text-forest-dark shadow-xl sm:-left-5">
              <div className="text-[9px] uppercase tracking-[0.2em] text-forest-dark/55">Studio</div>
              <div className="serif text-lg leading-tight">Made in Lagos</div>
            </div>
            <div className="absolute -right-2 top-5 rounded-full border border-gold/40 bg-forest-dark/80 px-4 py-2 text-[9px] uppercase tracking-[0.18em] text-cream backdrop-blur sm:-right-4">
              Small batch
            </div>
            {christmas ? (
              <ChristmasTree className="tree-sway pointer-events-none absolute -bottom-10 -right-5 z-10 h-44 w-auto sm:-bottom-12 sm:-right-7 sm:h-60 lg:h-64" />
            ) : null}
          </div>
        </Container>
      </section>

      <PromoBanner />

      <div className="overflow-hidden border-y border-gold-light/40 bg-gold-pale py-3">
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              aria-hidden={copy === 1}
              className="flex shrink-0 items-center gap-10 pr-10 text-[11px] uppercase tracking-[0.22em] text-forest-ink/80"
            >
              {["Handcrafted", "Curated", "Timeless", "Made in Nigeria", "Gift-Ready", "Small Batch"].map(
                (word) => (
                  <span key={word} className="flex items-center gap-10">
                    {word}
                    <span className="bead !h-1 !w-1" />
                  </span>
                ),
              )}
            </div>
          ))}
        </div>
      </div>

      <Container className="py-16 sm:py-20">
        <SectionHeading
          eyebrow="Featured"
          title="Pieces We Adore"
          action={
            <Link href="/shop" className="btn-ghost inline-flex items-center gap-1.5 text-sm">
              View all <ArrowRight size={14} />
            </Link>
          }
        />
        <div className="grid grid-cols-2 gap-5 sm:gap-7 md:grid-cols-4">
          {featured.map((product, index) => (
            <Reveal key={product.id} delay={index * 60}>
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>
      </Container>

      {arrivals.length > 0 ? (
        <section className="border-y border-edge-soft bg-surface py-16 sm:py-20">
          <Container>
            <SectionHeading
              eyebrow="Just In"
              title="New Arrivals"
              action={
                <Link href="/shop" className="btn-ghost inline-flex items-center gap-1.5 text-sm">
                  Shop new <ArrowRight size={14} />
                </Link>
              }
            />
            <div className="no-scrollbar -mx-5 flex snap-x gap-5 overflow-x-auto px-5 pb-3 sm:mx-0 sm:gap-7 sm:px-0">
              {arrivals.map((product) => (
                <div key={product.id} className="min-w-[210px] snap-start sm:min-w-[250px]">
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      {bestsellers.length > 0 ? (
        <Container className="py-16 sm:py-20">
          <SectionHeading eyebrow="Loved By You" title="Best Sellers" />
          <div className="grid grid-cols-2 gap-5 sm:gap-7 md:grid-cols-4">
            {bestsellers.map((product, index) => (
              <Reveal key={product.id} delay={index * 60}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        </Container>
      ) : null}

      <section className="bg-forest-dark text-cream">
        <Container className="grid items-center gap-10 py-16 sm:py-20 md:grid-cols-2 md:gap-14">
          <div className="order-2 md:order-1">
            <div className="mb-3 flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-gold-light">
              <span className="bead !h-1.5 !w-1.5" />
              Made For You
            </div>
            <h2 className="serif text-4xl leading-tight sm:text-5xl">Customized Pieces</h2>
            <p className="mt-4 max-w-md leading-relaxed text-cream/75">
              Add a name, an initial or a meaningful word to your own bead bracelet —
              thoughtfully handmade to order for birthdays, anniversaries, or a gift that
              says more than words can.
            </p>
            <ul className="mt-6 space-y-2.5 text-sm text-cream/70">
              {["Choose your beads and finish", "Add up to 14 characters", "Crafted and shipped in 2–4 days"].map(
                (line) => (
                  <li key={line} className="flex items-center gap-2.5">
                    <span className="grid h-5 w-5 place-items-center rounded-full border border-gold/50 text-gold-light">
                      <Sparkles size={10} />
                    </span>
                    {line}
                  </li>
                ),
              )}
            </ul>
            <Link href="/custom" className="btn btn-gold mt-8">
              Design Yours
            </Link>
          </div>
          <div className="relative order-1 md:order-2">
            <div className="overflow-hidden rounded-[1.8rem] border border-gold-light/30">
              <Image
                src="/images/custom.jpg"
                alt="Customized bead bracelet"
                width={720}
                height={540}
                sizes="(min-width: 768px) 46vw, 100vw"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            <div className="absolute bottom-4 left-4 rounded-xl bg-cream/95 px-4 py-3 text-forest-dark shadow-lg backdrop-blur">
              <div className="text-[9px] uppercase tracking-[0.2em] text-forest-dark/55">
                Personalised
              </div>
              <div className="serif text-base">Your name, your piece</div>
            </div>
          </div>
        </Container>
      </section>

      <Container className="py-16 sm:py-20">
        <SectionHeading
          eyebrow="By Stone"
          title="The Gemstone Collection"
          align="center"
          lead="Find a stone that matches your intention — each one chosen for colour, texture and meaning."
        />
        <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-4 lg:grid-cols-8">
          {GEMSTONES.map(([name, color]) => (
            <Link key={name} href={`/shop?q=${encodeURIComponent(name)}`} className="group text-center">
              <div
                className="relative mx-auto mb-2.5 grid aspect-square w-16 place-items-center rounded-full border border-edge transition duration-300 group-hover:-translate-y-1 group-hover:border-gold sm:w-[72px]"
                style={{ background: `${color}18` }}
              >
                <div
                  className="h-7 w-7 rounded-full shadow-inner transition group-hover:scale-110"
                  style={{ background: color }}
                />
                <span className="absolute inset-0 rounded-full ring-1 ring-inset ring-white/20" />
              </div>
              <div className="serif text-sm leading-tight">{name}</div>
            </Link>
          ))}
        </div>
      </Container>

      <section className="bg-gold-pale py-16 sm:py-20">
        <Container>
          <SectionHeading
            eyebrow="The Difference"
            title="Why Choose Zorie Collectibles"
            align="center"
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map(({ icon: Icon, title, body }, index) => (
              <Reveal key={title} delay={index * 70}>
                <div className="h-full rounded-[18px] border border-gold-light/40 bg-surface p-6 shadow-sm">
                  <span className="mb-4 grid h-10 w-10 place-items-center rounded-full bg-forest-dark text-gold-light">
                    <Icon size={17} />
                  </span>
                  <div className="serif text-xl leading-tight text-forest-ink">{title}</div>
                  <p className="mt-2 text-sm leading-relaxed text-muted-strong">{body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container className="text-center">
          <SectionHeading
            eyebrow="Customer Reviews"
            title="Kind Words"
            align="center"
            className="mb-5 sm:mb-6"
          />
          <TestimonialRotator />
        </Container>
      </section>

      <section className="pb-20">
        <Container className="mb-8 text-center">
          <div className="eyebrow">Follow Along</div>
          <h2 className="serif mt-2 text-3xl sm:text-4xl">@zories_collectibles</h2>
          <p className="section-lead mx-auto mt-3 text-sm">
            New pieces, styling notes and the occasional behind-the-scenes moment.
          </p>
        </Container>
        <div className="overflow-hidden">
          <div className="marquee-track">
            {[0, 1].map((copy) => (
              <div key={copy} aria-hidden={copy === 1} className="flex shrink-0">
                {products.slice(0, 6).map((product) => (
                  <a
                    key={`${copy}-${product.id}`}
                    href={STORE.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={copy === 1 ? -1 : undefined}
                    className="group relative aspect-square w-[33.333vw] shrink-0 overflow-hidden sm:w-[22vw] md:w-[16.666vw]"
                  >
                    <Image
                      src={product.img}
                      alt={product.name}
                      fill
                      sizes="(min-width: 768px) 17vw, (min-width: 640px) 22vw, 33vw"
                      className="object-cover transition duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 grid place-items-center bg-forest-dark/0 transition group-hover:bg-forest-dark/45">
                      <span className="grid h-10 w-10 scale-75 place-items-center rounded-full border border-cream/60 text-cream opacity-0 transition group-hover:scale-100 group-hover:opacity-100">
                        <Gem size={16} />
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
