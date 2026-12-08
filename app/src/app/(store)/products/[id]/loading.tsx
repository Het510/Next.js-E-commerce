export default function ProductDetailLoading() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 h-4 w-64 rounded bg-stone-200" />
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="aspect-square rounded-3xl bg-stone-200 lg:col-span-7" />
        <div className="h-[460px] rounded-3xl bg-stone-200 lg:col-span-5" />
      </div>
    </div>
  );
}
