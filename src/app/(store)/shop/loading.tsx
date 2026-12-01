import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";

export default function ShopLoading() {
  return (
    <>
      <div className="bg-forest-dark py-12 sm:py-16">
        <Container className="flex flex-col items-center gap-3">
          <Skeleton className="h-3 w-32 !bg-cream/15" />
          <Skeleton className="h-10 w-64 !bg-cream/20" />
        </Container>
      </div>
      <Container className="py-10 sm:py-14">
        <div className="grid gap-10 md:grid-cols-[210px_1fr] lg:gap-14">
          <div className="hidden space-y-3 md:block">
            <Skeleton className="mb-4 h-3 w-20" />
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-5 w-full" />
            ))}
          </div>
          <div>
            <div className="mb-6 flex items-center justify-between">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-32" />
            </div>
            <div className="grid grid-cols-2 gap-5 sm:gap-7 lg:grid-cols-3">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-[4/5] w-full !rounded-[18px]" />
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
