import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Clock3,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  Sparkles,
  Truck,
  Twitter,
} from "lucide-react";
import { STORE } from "@/lib/config";
import { DEFAULT_STORE_SETTINGS } from "@/lib/settings";
import type { StoreSettings } from "@/lib/types";
import { NewsletterForm } from "@/components/forms/NewsletterForm";
import { BackToTop } from "./BackToTop";
import { InstallApp } from "./InstallApp";

const SHOP_LINKS = [
  ["Men's Bracelets", "/shop?cat=Men%27s%20Bracelets"],
  ["Customized Name Bracelets", "/shop?cat=Customized%20Name%20Bracelets"],
  ["Necklace & Bracelet Sets", "/shop?cat=Necklace%20%26%20Bracelet%20Sets"],
  ["Pearl Collection", "/shop?cat=Pearl%20Collection"],
  ["Gift Sets", "/shop?cat=Gift%20Sets"],
] as const;

const COMPANY_LINKS = [
  ["About Us", "/about"],
  ["Customize", "/custom"],
  ["Track Order", "/track"],
  ["My Account", "/account"],
  ["Shipping & Returns", "/policies/shipping"],
  ["FAQ", "/faq"],
  ["Contact Us", "/contact"],
] as const;

const TRUST = [
  [Sparkles, "Handcrafted", "Made piece by piece"],
  [Truck, "Nationwide", "Delivery across Nigeria"],
  [Package, "Gift-ready", "Wrapped with care"],
] as const;

export function Footer({ settings = DEFAULT_STORE_SETTINGS }: { settings?: StoreSettings }) {
  return (
    <footer
      id="contact"
      className="storefront-only relative mt-24 overflow-hidden bg-forest-dark text-cream"
    >
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/70 to-transparent" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(1000px 460px at 8% 0%, rgba(236,156,89,0.22), transparent 62%), radial-gradient(900px 460px at 92% 100%, rgba(236,156,89,0.12), transparent 60%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-16 left-1/2 -translate-x-1/2 select-none whitespace-nowrap serif text-[24vw] italic leading-none text-cream/[0.035]"
      >
        Zorie
      </div>

      <div className="container-page relative">
        <div className="grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-[1.45fr_0.95fr_0.95fr_1.15fr] lg:gap-10 lg:py-16">
          <div>
            <Link
              href="/"
              aria-label="Zorie Collectibles — home"
              className="group inline-flex items-center gap-3"
            >
              <span className="grid h-16 w-16 place-items-center rounded-2xl bg-cream p-2.5 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.85)] ring-1 ring-gold/40 transition group-hover:ring-gold/70">
                <Image
                  src="/logo.png"
                  alt=""
                  width={277}
                  height={197}
                  className="h-auto w-full"
                />
              </span>
              <span className="serif text-2xl leading-none text-cream sm:text-[1.7rem]">
                Zorie <span className="italic text-gold-light">Collectibles</span>
              </span>
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-cream/65">
              Beauty meets meaning. Handcrafted bead jewellery and curated accessories,
              designed to tell your story — proudly from Nigeria.
            </p>
            <div className="mt-6 flex gap-2.5">
              <SocialLink href={STORE.instagram} label="Instagram">
                <Instagram size={16} />
              </SocialLink>
              <SocialLink href={STORE.facebook} label="Facebook">
                <Facebook size={16} />
              </SocialLink>
              <SocialLink href={STORE.twitter} label="X (Twitter)">
                <Twitter size={15} />
              </SocialLink>
              <SocialLink href={STORE.tiktok} label="TikTok">
                <MessageCircle size={16} />
              </SocialLink>
            </div>
          </div>

          <FooterColumn title="Shop" links={SHOP_LINKS} />
          <FooterColumn title="Company" links={COMPANY_LINKS} />

          <div>
            <ColumnTitle>Get in touch</ColumnTitle>
            <ul className="space-y-3.5 text-sm text-cream/70">
              <li className="flex items-start gap-2.5">
                <MapPin size={15} className="mt-0.5 shrink-0 text-gold-light" />
                <span>{settings.address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail size={15} className="mt-0.5 shrink-0 text-gold-light" />
                <a href={`mailto:${STORE.email}`} className="transition hover:text-gold-light">
                  {STORE.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone size={15} className="mt-0.5 shrink-0 text-gold-light" />
                <a
                  href={`tel:${settings.phone.replace(/\s/g, "")}`}
                  className="transition hover:text-gold-light"
                >
                  {settings.phone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MessageCircle size={15} className="mt-0.5 shrink-0 text-gold-light" />
                <a
                  href={`https://wa.me/${settings.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition hover:text-gold-light"
                >
                  WhatsApp us
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock3 size={15} className="mt-0.5 shrink-0 text-gold-light" />
                <span>Mon – Sat · 9am – 7pm WAT</span>
              </li>
            </ul>
            <Link
              href="/contact"
              className="group mt-5 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-light transition hover:text-cream"
            >
              Book a styling chat
              <ArrowRight size={13} className="transition group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        <div className="grid gap-6 border-t border-cream/10 py-9 lg:grid-cols-[1fr_1fr_1fr_1.2fr] lg:gap-8">
          {TRUST.map(([Icon, title, copy]) => (
            <div key={title} className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-cream/15 bg-cream/[0.05] text-gold-light">
                <Icon size={16} />
              </span>
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-cream/85">
                  {title}
                </div>
                <div className="mt-1 text-[11px] leading-relaxed text-cream/45">{copy}</div>
              </div>
            </div>
          ))}

          <div className="glass-dark rounded-2xl p-4 lg:col-span-1">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-gold-light">
                The Zorie Letter
              </span>
              <span className="text-[8px] uppercase tracking-[0.14em] text-cream/40">
                Early access
              </span>
            </div>
            <NewsletterForm variant="compact" />
            <p className="mt-2 text-[10px] leading-relaxed text-cream/40">
              By subscribing you agree to our{" "}
              <Link
                href="/policies/privacy"
                className="underline decoration-cream/25 underline-offset-2 transition hover:text-gold-light"
              >
                privacy policy
              </Link>
              .
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center gap-3 border-t border-cream/10 py-4 text-[10px] tracking-[0.12em] text-cream/55 sm:flex-row sm:justify-between">
          <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1">
            <span>© {new Date().getFullYear()} Zorie Collectibles</span>
            <span className="h-1 w-1 rounded-full bg-gold/60" aria-hidden />
            <span>Handcrafted in Lagos, Nigeria</span>
          </div>
          <div className="flex items-center gap-3">
            <InstallApp />
            <span className="h-3 w-px bg-cream/15" aria-hidden />
            <Link
              href="/admin"
              aria-label="Admin sign in"
              title="Staff only"
              className="inline-flex items-center rounded-full opacity-70 transition hover:opacity-100"
            >
              <span className="grid h-5 w-5 place-items-center rounded-full bg-cream p-0.5 ring-1 ring-gold/40">
                <Image
                  src="/logo.png"
                  alt=""
                  width={277}
                  height={197}
                  className="h-auto w-full"
                />
              </span>
            </Link>
            <span className="h-3 w-px bg-cream/15" aria-hidden />
            <BackToTop />
          </div>
        </div>
      </div>
    </footer>
  );
}

function ColumnTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-5 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-light">
      <span className="bead !h-1 !w-1" />
      {children}
    </div>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: readonly (readonly [string, string])[];
}) {
  return (
    <div>
      <ColumnTitle>{title}</ColumnTitle>
      <ul className="space-y-3">
        {links.map(([label, href]) => (
          <li key={href}>
            <Link
              href={href}
              className="group inline-flex items-center gap-2.5 text-sm text-cream/65 transition-colors hover:text-gold-light"
            >
              <span className="h-px w-3 bg-cream/15 transition-colors group-hover:bg-gold-light" />
              <span>{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SocialLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="grid h-9 w-9 place-items-center rounded-full border border-cream/20 text-cream/65 transition hover:-translate-y-0.5 hover:border-gold hover:bg-cream/[0.04] hover:text-gold-light"
    >
      {children}
    </a>
  );
}
