import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";

export default function ProductLoading() {
  return (
    <Container className="py-8 sm:py-12">
      <Skeleton className="mb-6 h-3 w-56" />
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
        <div className="space-y-4">
          <Skeleton className="aspect-[4/5] w-full !rounded-[1.7rem]" />
          <div className="glass grid grid-cols-3 gap-2 p-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-9 w-full !rounded-2xl" />
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-6 w-28" />
          <div className="space-y-2 pt-2">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-2/3" />
          </div>
          <div className="flex gap-2 pt-4">
            <Skeleton className="h-9 w-20 !rounded-full" />
            <Skeleton className="h-9 w-20 !rounded-full" />
          </div>
          <Skeleton className="mt-4 h-12 w-full !rounded-full" />
          <Skeleton className="h-12 w-full !rounded-full" />
        </div>
      </div>
    </Container>
  );
}
