import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = { title: "Confirming Payment" };

type SearchParams = Promise<{ ref?: string }>;

export default async function OpayCallbackPage({ searchParams }: { searchParams: SearchParams }) {
  const { ref } = await searchParams;
  return (
    <Container className="max-w-md py-20 text-center">
      <span className="mx-auto mb-6 grid h-16 w-16 place-items-center rounded-full bg-gold-pale text-gold">
        <CheckCircle2 size={26} />
      </span>
      <div className="eyebrow mb-2">Payment</div>
      <h1 className="serif text-3xl">Confirming your payment</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        {ref ? (
          <>We received your OPay reference <b className="text-forest-ink">{ref}</b>. </>
        ) : null}
        Your order will appear in your account and we will confirm the transfer shortly.
      </p>
      <div className="mt-8 flex flex-col gap-3">
        <Link href="/account" className="btn btn-forest">
          View My Orders
        </Link>
        <Link href="/track" className="btn btn-outline">
          Track an Order
        </Link>
      </div>
    </Container>
  );
}
