import type { Metadata } from "next";
import Link from "next/link";
import { TrackOrderForm } from "@/components/forms/TrackOrderForm";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Track Order",
  description: "Track your Zorie Collectibles order.",
};

export default function TrackPage() {
  return (
    <>
      <PageHero
        eyebrow="Order Status"
        title="Track Your Order"
        subtitle="Enter the order number and the email you used at checkout to see the latest update."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Track Order" }]}
      />
      <Container className="max-w-xl py-14">
        <div className="surface-card p-6 sm:p-8">
          <TrackOrderForm />
        </div>
        <p className="mt-6 text-center text-xs text-muted">
          Signed in?{" "}
          <Link href="/account" className="text-gold underline underline-offset-2">
            View my orders
          </Link>
        </p>
      </Container>
    </>
  );
}
