import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";

export default function ShopLoading() {
  return (
    <>
      <div className="hero-stage relative overflow-hidden py-14 sm:py-20">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#ec9c59]/20 blur-3xl"
        />
        <Container className="relative flex flex-col items-center gap-3">
          <Skeleton className="h-3 w-32 !bg-cream/15" />
          <Skeleton className="h-10 w-64 !bg-cream/20" />
          <Skeleton className="h-3 w-80 max-w-full !bg-cream/10" />
        </Container>
      </div>
      <Container className="py-10 sm:py-14">
        <div className="grid gap-8 md:grid-cols-[232px_1fr] lg:gap-12">
          <div className="hidden md:block">
            <div className="glass space-y-3 rounded-[26px] p-5">
              <Skeleton className="mb-4 h-3 w-20" />
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-8 w-full !rounded-xl" />
              ))}
            </div>
          </div>
          <div>
            <div className="glass mb-6 flex items-center justify-between rounded-[22px] p-4">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-32 !rounded-full" />
            </div>
            <div className="grid grid-cols-2 gap-5 sm:gap-7 lg:grid-cols-3">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-[4/5] w-full !rounded-[22px]" />
                  <Skeleton className="h-2.5 w-20" />
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="h-3 w-16" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </>
  );
}
