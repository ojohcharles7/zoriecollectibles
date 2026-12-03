import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Sparkles } from "lucide-react";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = { title: "Confirming Payment" };

type SearchParams = Promise<{ ref?: string }>;

export default async function OpayCallbackPage({ searchParams }: { searchParams: SearchParams }) {
  const { ref } = await searchParams;
  return (
    <Container className="max-w-md py-20">
      <div className="glass relative overflow-hidden rounded-[30px] px-6 py-10 text-center sm:px-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full bg-gold/25 blur-3xl"
        />
        <span className="icon-tile relative mx-auto mb-6 !h-16 !w-16 !rounded-2xl">
          <CheckCircle2 size={26} />
        </span>
        <div className="eyebrow mb-2 flex items-center justify-center gap-1.5">
          <Sparkles size={12} /> Payment
        </div>
        <h1 className="serif text-3xl">Confirming your payment</h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted-strong">
          {ref ? (
            <>We received your OPay reference <b className="text-forest-ink">{ref}</b>. </>
          ) : null}
          Your order will appear in your account and we will confirm the transfer shortly.
        </p>
        <div className="mt-8 flex flex-col gap-3">
          <Link href="/account" className="btn btn-gold">
            View My Orders
          </Link>
          <Link href="/track" className="btn btn-outline">
            Track an Order
          </Link>
        </div>
      </div>
    </Container>
  );
}
