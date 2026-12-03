import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Compass, Gem, Heart, Sparkles, Target } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "About Us",
  description: "The story behind Zorie Collectibles — beauty meets meaning.",
};

const VALUES = [
  "Quality",
  "Integrity",
  "Creativity",
  "Customer Satisfaction",
  "Affordability",
  "Trust",
  "Excellence",
];

const PILLARS = [
  {
    icon: Target,
    label: "Mission",
    body: "To provide beautiful, quality and meaningful jewellery and lifestyle pieces at accessible prices while delivering exceptional customer service.",
  },
  {
    icon: Compass,
    label: "Vision",
    body: "To build a trusted African lifestyle and jewellery brand recognized for quality, creativity, excellent service and timeless pieces — enjoyed locally and globally.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="Our Story"
        title="About Zorie Collectibles"
        subtitle="Beauty meets meaning — handcrafted pieces made to celebrate the people and moments that matter."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "About" }]}
      />

      <Container className="py-14 sm:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <Reveal>
            <div className="mb-3 flex items-center gap-2 text-[10px] uppercase tracking-[0.26em] text-gold">
              <span className="h-px w-6 bg-gradient-to-r from-transparent to-gold/70" />
              The Zorie Story
            </div>
            <p className="serif text-2xl leading-relaxed text-ink sm:text-[1.75rem]">
              Zorie Collectibles is a lifestyle and jewellery brand focused on providing
              beautiful, quality and meaningful pieces that allow people to express themselves
              with confidence.
            </p>
            <div className="mt-6 space-y-4 text-sm leading-relaxed text-muted-strong sm:text-[0.95rem]">
              <p>
                We specialize in handcrafted and carefully curated bead jewellery, including
                gemstone bracelets, necklaces, customized name-tag beads, freshwater pearls,
                coral beads and other unique accessories.
              </p>
              <p>
                At Zorie Collectibles, we believe jewellery should be more than something you
                wear. It should tell a story, represent a memory, celebrate a person or simply
                make you feel beautiful. Our goal is to combine luxury, simplicity, creativity
                and affordability while delivering an exceptional customer experience.
              </p>
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/shop" className="btn btn-gold inline-flex items-center gap-2">
                Shop the collection <ArrowRight size={15} />
              </Link>
              <Link href="/contact" className="btn btn-outline">
                Say hello
              </Link>
            </div>
          </Reveal>

          <Reveal delay={100} className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-4 rounded-[2.6rem] border border-gold/25"
            />
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2.2rem] border border-frame/70 shadow-[0_40px_100px_-48px_rgba(54,22,8,0.6)]">
              <Image
                src="/images/hero.jpg"
                alt="Zorie Collectibles handcrafted jewellery"
                fill
                sizes="(min-width: 1024px) 42vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1a0b04]/55 via-transparent to-transparent" />
            </div>
            <div className="glass absolute -bottom-6 left-4 flex items-center gap-3 rounded-2xl px-4 py-3 sm:left-6">
              <span className="icon-tile !h-10 !w-10 !rounded-xl">
                <Gem size={16} />
              </span>
              <div>
                <div className="text-[9px] uppercase tracking-[0.2em] text-muted">Made by hand</div>
                <div className="serif text-base leading-tight text-forest-ink">Lagos, Nigeria</div>
              </div>
            </div>
            <div className="glass absolute -right-3 top-6 hidden items-center gap-2 rounded-full px-4 py-2 text-[9px] uppercase tracking-[0.18em] text-forest-ink sm:flex">
              <Heart size={12} className="text-gold" /> Meaning in every piece
            </div>
          </Reveal>
        </div>

        <div className="mt-20 grid gap-5 sm:grid-cols-2">
          {PILLARS.map(({ icon: Icon, label, body }, index) => (
            <Reveal key={label} delay={index * 80}>
              <div className="glass hover-lift h-full rounded-[26px] p-7">
                <span className="icon-tile mb-5">
                  <Icon size={18} />
                </span>
                <div className="eyebrow mb-2">{label}</div>
                <p className="serif text-xl leading-snug text-forest-ink">{body}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-16">
          <div className="glass relative overflow-hidden rounded-[30px] px-6 py-10 text-center sm:px-12">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-14 -top-16 h-48 w-48 rounded-full bg-gold/20 blur-3xl"
            />
            <div className="eyebrow mb-3 flex items-center justify-center gap-2">
              <Sparkles size={12} /> Our Values
            </div>
            <h2 className="serif text-3xl text-ink">What we stand for</h2>
            <div className="mt-7 flex flex-wrap justify-center gap-2.5">
              {VALUES.map((value) => (
                <span key={value} className="chip">
                  <Sparkles size={11} />
                  {value}
                </span>
              ))}
            </div>
          </div>
        </Reveal>
      </Container>
    </>
  );
}
