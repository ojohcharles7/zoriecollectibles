import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <section className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <span className="mb-6 grid h-16 w-16 place-items-center rounded-full bg-gold-pale text-gold">
        <Compass size={26} />
      </span>
      <div className="eyebrow mb-2">404</div>
      <h1 className="serif text-4xl">Page not found</h1>
      <p className="mt-3 max-w-sm text-sm text-muted">
        We couldn&apos;t find that page. It may have moved, or the link may be old.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/" className="btn btn-forest">
          Back to Home
        </Link>
        <Link href="/shop" className="btn btn-outline">
          Shop the Collection
        </Link>
      </div>
    </section>
  );
}
