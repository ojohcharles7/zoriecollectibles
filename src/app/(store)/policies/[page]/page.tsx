import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { POLICIES } from "@/lib/constants";
import { getStoreSettings } from "@/lib/settings";
import { naira, usd } from "@/lib/format";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Container";

type Params = Promise<{ page: string }>;

export function generateStaticParams() {
  return Object.keys(POLICIES).map((page) => ({ page }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { page } = await params;
  const policy = POLICIES[page];
  return { title: policy ? policy.title : "Store Policies" };
}

export default async function PolicyPage({ params }: { params: Params }) {
  const { page } = await params;
  const policy = POLICIES[page];
  if (!policy) notFound();

  const settings = await getStoreSettings();
  const methodFees = settings.deliveryMethods
    .filter((method) => method.enabled)
    .map((method) => {
      const feeUsd = usd(method.fee, settings.usdRate);
      return `${method.label} ${naira(method.fee)}${feeUsd ? ` (≈ ${feeUsd})` : ""}`;
    })
    .join(", ");
  const thresholdUsd = usd(settings.freeDeliveryThreshold, settings.usdRate);
  const freeDeliveryLine =
    settings.freeDeliveryThreshold > 0
      ? ` Home delivery is free from ${naira(settings.freeDeliveryThreshold)}${thresholdUsd ? ` (≈ ${thresholdUsd})` : ""}; pickup fees are always charged.`
      : " Home delivery is free on every order; pickup fees are always charged.";
  const sections = policy.sections.map((section) => {
    if (page !== "shipping" || section.heading !== "Delivery") return section;
    return {
      ...section,
      body: settings.deliveryEnabled
        ? `We deliver nationwide across Nigeria. Orders ship within 2–4 business days of confirmation. Delivery options: ${methodFees || "standard delivery"}.${freeDeliveryLine}`
        : "We deliver nationwide across Nigeria. Orders ship within 2–4 business days of confirmation, and delivery is free on every order.",
    };
  });

  return (
    <>
      <PageHero
        eyebrow="Store Policies"
        title={policy.title}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Policies", href: "/policies/shipping" },
          { label: policy.title },
        ]}
      />
      <Container className="max-w-3xl py-14 sm:py-16">
        <nav className="mb-8 flex flex-wrap gap-2">
          {Object.entries(POLICIES).map(([key, value]) => (
            <Link
              key={key}
              href={`/policies/${key}`}
              className="chip"
              data-active={page === key}
            >
              {value.title}
            </Link>
          ))}
        </nav>
        <div className="glass relative overflow-hidden rounded-[28px] p-6 sm:p-9">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-gold/15 blur-3xl"
          />
          <div className="policy-body relative">
            {sections.map((section) => (
              <div key={section.heading}>
                <h3>{section.heading}</h3>
                <p>{section.body}</p>
              </div>
            ))}
          </div>
        </div>
        <p className="mt-8 text-center text-xs text-muted">
          Questions about this policy?{" "}
          <Link href="/contact" className="text-gold underline underline-offset-2">
            Contact us
          </Link>
        </p>
      </Container>
    </>
  );
}
