import { cn } from "@/lib/utils";

export function ProductCardSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-stone-200/80 bg-white p-3">
      <div className="aspect-[4/5] w-full rounded-xl bg-stone-200" />
      <div className="mt-4 space-y-2.5 px-1">
        <div className="h-3 w-1/3 rounded bg-stone-200" />
        <div className="h-4 w-5/6 rounded bg-stone-200" />
        <div className="flex items-center justify-between pt-1">
          <div className="h-5 w-1/4 rounded bg-stone-200" />
          <div className="h-4 w-12 rounded bg-stone-200" />
        </div>
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeleton key={idx} />
      ))}
    </div>
  );
}

export function SkeletonBox({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-xl bg-stone-200", className)} />;
}
