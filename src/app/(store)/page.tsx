import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Gem,
  Heart,
  PenLine,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import { getProducts } from "@/lib/catalog";
import { getStoreSettings } from "@/lib/settings";
import { ProductCard } from "@/components/storefront/ProductCard";
import { TestimonialRotator } from "@/components/storefront/TestimonialRotator";
import { ServiceRibbon } from "@/components/storefront/ServiceRibbon";
import { HolidayOfferBanner } from "@/components/storefront/HolidayOfferBanner";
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

      <section className="hero-stage relative overflow-hidden text-cream">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#ec9c59]/20 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-[#8f3e01]/45 blur-3xl"
        />
        <Container className="relative grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16 lg:py-24">
          <Reveal className="relative">
            <div className="relative mb-6 inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 pr-10 text-[10px] font-medium uppercase tracking-[0.24em] text-cream/85 backdrop-blur-md">
              <span className="bead" />
              <span className="bead !bg-cream" />
              <span className="bead" />
              <span className="ml-1">Handcrafted Bead Jewellery</span>
              <span className="pointer-events-none absolute -right-8 -top-7 h-14 w-14 rotate-12 drop-shadow-[0_10px_18px_rgba(10,6,4,0.55)]">
                <Image
                  src="/images/christmas-star.png"
                  alt=""
                  width={360}
                  height={352}
                  aria-hidden
                  className="animate-float h-full w-full object-contain"
                />
              </span>
            </div>
            <h1 className="serif text-[2.85rem] leading-[1.0] tracking-tight text-cream sm:text-6xl lg:text-[4.4rem]">
              Jewellery That
              <br />
              <span className="copper-text italic">Tells Your Story.</span>
            </h1>
            <p className="mt-6 max-w-md leading-relaxed text-cream/80">
              Welcome to Zorie Collectibles, where beauty meets meaning. Carefully curated
              bead jewellery and unique accessories, crafted with quality, simplicity and
              individuality in mind.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="btn btn-gold btn-lg">
                Shop Now <ArrowRight size={16} />
              </Link>
              <Link href="/custom" className="btn btn-outline-cream btn-lg">
                Design Yours
              </Link>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-2.5">
              {HERO_TRUST.map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-2 text-[10px] uppercase tracking-[0.14em] text-cream/80 backdrop-blur-md"
                >
                  <Icon size={13} className="text-gold-light" />
                  {label}
                </span>
              ))}
            </div>
          </Reveal>

          <Reveal delay={120} className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div
              className="absolute -inset-4 hidden rounded-[2.6rem] border border-white/10 sm:block"
              aria-hidden
            />
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2.2rem] border border-gold-light/30 shadow-[0_40px_100px_-40px_rgba(0,0,0,0.85)]">
              <Image
                src="/images/hero.jpg"
                alt="Zorie Collectibles handcrafted jewellery"
                fill
                priority
                sizes="(min-width: 1024px) 44vw, (min-width: 768px) 46vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1a0b04]/70 via-transparent to-transparent" />
            </div>

            <div className="absolute -left-3 top-1/3 hidden flex-col gap-1.5 sm:flex">
              {GEMSTONES.slice(0, 4).map(([, color]) => (
                <span
                  key={color}
                  className="h-4 w-4 rounded-full ring-1 ring-white/30"
                  style={{ background: color }}
                />
              ))}
            </div>
          </Reveal>
        </Container>
      </section>

      <ServiceRibbon
        deliveryEnabled={settings.deliveryEnabled}
        freeDeliveryThreshold={settings.freeDeliveryThreshold}
        usdRate={settings.usdRate}
      />

      <HolidayOfferBanner />

      <Container className="py-16 sm:py-20">
        <SectionHeading
          eyebrow="Featured"
          title="Pieces We Adore"
          lead="A small, considered edit of the pieces our customers reach for again and again."
          action={
            <Link href="/shop" className="btn btn-ghost inline-flex items-center gap-1.5 text-sm">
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
        <section className="relative border-y border-edge-soft bg-surface/55 py-16 sm:py-20">
          <Container>
            <SectionHeading
              eyebrow="Just In"
              title="New Arrivals"
              action={
                <Link href="/shop" className="btn btn-ghost inline-flex items-center gap-1.5 text-sm">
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

      <section className="relative overflow-hidden bg-forest-dark text-cream">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 top-10 h-72 w-72 rounded-full bg-[#ec9c59]/15 blur-3xl"
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
        <Container className="relative grid items-center gap-10 py-16 sm:py-20 md:grid-cols-2 md:gap-14">
          <Reveal className="order-2 md:order-1">
            <div className="mb-3 flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-gold-light">
              <span className="bead !h-1.5 !w-1.5" />
              Made For You
            </div>
            <h2 className="serif text-4xl leading-tight sm:text-5xl">Customized Pieces</h2>
            <p className="mt-4 max-w-md leading-relaxed text-cream/70">
              Add a name, an initial or a meaningful word to your own bead bracelet —
              thoughtfully handmade to order for birthdays, anniversaries, or a gift that
              says more than words can.
            </p>
            <ul className="mt-6 space-y-2.5 text-sm text-cream/70">
              {["Choose your beads and finish", "Add up to 14 characters", "Crafted and shipped in 2–4 days"].map(
                (line) => (
                  <li key={line} className="flex items-center gap-2.5">
                    <span className="grid h-6 w-6 place-items-center rounded-full border border-gold/40 bg-white/[0.04] text-gold-light">
                      <Sparkles size={11} />
                    </span>
                    {line}
                  </li>
                ),
              )}
            </ul>
            <Link href="/custom" className="btn btn-gold mt-8">
              Design Yours <ArrowRight size={15} />
            </Link>
          </Reveal>
          <Reveal delay={90} className="relative order-1 md:order-2">
            <div className="overflow-hidden rounded-[1.9rem] border border-gold-light/25 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.8)]">
              <Image
                src="/images/custom.jpg"
                alt="Customized bead bracelet"
                width={720}
                height={540}
                sizes="(min-width: 768px) 46vw, 100vw"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </Reveal>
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
                className="relative mx-auto mb-2.5 grid aspect-square w-16 place-items-center rounded-full border border-edge bg-surface/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_14px_30px_-22px_rgba(54,22,8,0.5)] transition duration-300 group-hover:-translate-y-1 group-hover:border-gold sm:w-[72px]"
                style={{ background: `${color}18` }}
              >
                <div
                  className="h-7 w-7 rounded-full shadow-inner transition group-hover:scale-110"
                  style={{ background: color }}
                />
                <span className="absolute inset-0 rounded-full ring-1 ring-inset ring-white/25" />
              </div>
              <div className="serif text-sm leading-tight">{name}</div>
            </Link>
          ))}
        </div>
      </Container>

      <section className="relative overflow-hidden bg-gold-pale/55 py-16 sm:py-20">
        <Container>
          <SectionHeading
            eyebrow="The Difference"
            title="Why Choose Zorie Collectibles"
            align="center"
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map(({ icon: Icon, title, body }, index) => (
              <Reveal key={title} delay={index * 70}>
                <div className="glass hover-lift h-full rounded-[24px] p-6 hover:border-gold/40">
                  <span className="icon-tile mb-5">
                    <Icon size={18} />
                  </span>
                  <div className="serif text-xl leading-tight text-forest-ink">{title}</div>
                  <p className="mt-2 text-sm leading-relaxed text-muted-strong">{body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container className="text-center">
          <SectionHeading
            eyebrow="Customer Reviews"
            title="Kind Words"
            align="center"
            className="mb-7 sm:mb-8"
          />
          <TestimonialRotator />
        </Container>
      </section>

      <section className="pb-16 sm:pb-20">
        <Container>
          <div className="hero-stage relative overflow-hidden rounded-[32px] px-6 py-14 text-center text-cream sm:px-12 sm:py-16">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[#ec9c59]/20 blur-3xl"
            />
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-[10px] uppercase tracking-[0.22em] text-gold-light backdrop-blur-md">
              <Star size={12} fill="currentColor" /> The Zorie edit
            </div>
            <h2 className="serif mx-auto max-w-xl text-3xl leading-tight sm:text-5xl">
              Find the piece that <span className="copper-text italic">feels like you.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-cream/70">
              Handcrafted in small batches, gift-ready, and delivered across Nigeria.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/shop" className="btn btn-gold btn-lg">
                Shop the collection <ArrowRight size={16} />
              </Link>
              <Link href="/contact" className="btn btn-outline-cream btn-lg">
                Talk to us
              </Link>
            </div>
          </div>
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
        <div className="marquee-fade overflow-hidden">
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
                    <div className="absolute inset-0 grid place-items-center bg-[#361608]/0 transition group-hover:bg-[#361608]/45">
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
