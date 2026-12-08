import { ProductGridSkeleton } from "@/components/ui/Skeleton";

export default function ProductsLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 space-y-3">
        <div className="h-3 w-28 animate-pulse rounded bg-stone-200" />
        <div className="h-10 w-64 animate-pulse rounded bg-stone-200" />
      </div>
      <div className="mb-8 h-36 animate-pulse rounded-2xl bg-stone-200" />
      <ProductGridSkeleton count={12} />
    </div>
  );
}
