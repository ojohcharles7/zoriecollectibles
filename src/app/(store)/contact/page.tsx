import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, PackageCheck, Phone } from "lucide-react";
import { STORE } from "@/lib/config";
import { getStoreSettings } from "@/lib/settings";
import { ContactForm } from "@/components/forms/ContactForm";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Zorie Collectibles.",
};

export default async function ContactPage() {
  const settings = await getStoreSettings();
  const channels = [
    {
      icon: Mail,
      label: "Email",
      value: STORE.email,
      href: `mailto:${STORE.email}`,
    },
    {
      icon: Phone,
      label: "Phone",
      value: settings.phone,
      href: `tel:${settings.phone.replace(/\s/g, "")}`,
    },
    {
      icon: MessageCircle,
      label: "WhatsApp",
      value: "Fastest response",
      href: `https://wa.me/${settings.whatsapp}`,
      external: true,
    },
    {
      icon: MapPin,
      label: "Studio",
      value: settings.address,
    },
  ];

  return (
    <>
      <PageHero
        eyebrow="We're Here to Help"
        title="Contact Zorie Collectibles"
        subtitle="Questions about a piece, an order, or a custom design? We'd love to hear from you."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]}
      />

      <Container className="grid gap-8 py-14 sm:py-16 md:grid-cols-[1.05fr_0.95fr] md:gap-12">
        <Reveal>
          <div className="glass relative overflow-hidden rounded-[28px] p-6 sm:p-8">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-gold/20 blur-3xl"
            />
            <div className="mb-6">
              <div className="eyebrow mb-2">Message us</div>
              <h2 className="serif text-2xl">Send us a message</h2>
              <p className="mt-1.5 text-sm text-muted-strong">
                We usually reply within one business day.
              </p>
            </div>
            <ContactForm />
          </div>
        </Reveal>

        <Reveal delay={90}>
          <div>
            <div className="eyebrow mb-2">Direct lines</div>
            <h2 className="serif text-2xl">Get in touch</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 md:grid-cols-1">
              {channels.map(({ icon: Icon, label, value, href, external }) => {
                const content = (
                  <div className="glass-soft flex items-start gap-3.5 rounded-[20px] p-4 transition duration-300 hover:-translate-y-0.5 hover:border-gold/50">
                    <span className="icon-tile !h-10 !w-10 !rounded-xl">
                      <Icon size={16} />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[10px] uppercase tracking-[0.16em] text-muted">
                        {label}
                      </div>
                      <div className="mt-0.5 truncate text-sm text-forest-ink">{value}</div>
                    </div>
                  </div>
                );
                if (!href) return <div key={label}>{content}</div>;
                return (
                  <a
                    key={label}
                    href={href}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noopener noreferrer" : undefined}
                  >
                    {content}
                  </a>
                );
              })}
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-1">
              <div className="glass-soft flex items-start gap-3.5 rounded-[20px] p-4">
                <span className="icon-tile !h-10 !w-10 !rounded-xl">
                  <Clock size={16} />
                </span>
                <div>
                  <div className="text-[10px] uppercase tracking-[0.16em] text-muted">
                    Opening hours
                  </div>
                  <div className="mt-0.5 text-sm text-forest-ink">Mon – Sat · 9am – 7pm WAT</div>
                </div>
              </div>
              <div className="glass-soft flex items-start gap-3.5 rounded-[20px] p-4">
                <span className="icon-tile !h-10 !w-10 !rounded-xl">
                  <PackageCheck size={16} />
                </span>
                <div>
                  <div className="text-[10px] uppercase tracking-[0.16em] text-muted">
                    Order support
                  </div>
                  <div className="mt-0.5 text-sm text-forest-ink">
                    Include your order number in your message.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </>
  );
}
