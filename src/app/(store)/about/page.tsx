import type { Metadata } from "next";
import { Compass, Sparkles, Target } from "lucide-react";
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

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="Our Story"
        title="About Zorie Collectibles"
        subtitle="Beauty meets meaning — handcrafted pieces made to celebrate the people and moments that matter."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "About" }]}
      />

      <Container className="max-w-4xl py-14 sm:py-16">
        <Reveal>
          <p className="serif text-xl leading-relaxed text-ink sm:text-2xl">
            Zorie Collectibles is a lifestyle and jewellery brand focused on providing
            beautiful, quality and meaningful pieces that allow people to express themselves
            with confidence.
          </p>
        </Reveal>
        <Reveal delay={80}>
          <p className="mt-6 leading-relaxed text-muted-strong">
            We specialize in handcrafted and carefully curated bead jewellery, including
            gemstone bracelets, necklaces, customized name-tag beads, freshwater pearls, coral
            beads and other unique accessories.
          </p>
        </Reveal>
        <Reveal delay={140}>
          <p className="mt-4 leading-relaxed text-muted-strong">
            At Zorie Collectibles, we believe jewellery should be more than something you wear.
            It should tell a story, represent a memory, celebrate a person or simply make you
            feel beautiful. Our goal is to combine luxury, simplicity, creativity and
            affordability while delivering an exceptional customer experience.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-5 sm:grid-cols-2">
          {[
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
          ].map(({ icon: Icon, label, body }, index) => (
            <Reveal key={label} delay={index * 80}>
              <div className="surface-card h-full p-7">
                <span className="mb-4 grid h-10 w-10 place-items-center rounded-full bg-gold-pale text-gold">
                  <Icon size={17} />
                </span>
                <div className="eyebrow mb-2">{label}</div>
                <p className="serif text-xl leading-snug text-forest-ink">{body}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-16 text-center">
          <div className="eyebrow mb-5">Our Values</div>
          <div className="flex flex-wrap justify-center gap-2.5">
            {VALUES.map((value) => (
              <span key={value} className="chip">
                <Sparkles size={11} />
                {value}
              </span>
            ))}
          </div>
        </div>
      </Container>
    </>
  );
}
