import { WishlistClient } from "@/components/store/WishlistClient";

export const metadata = {
  title: "Wishlist",
};

export default function WishlistPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
          Saved For Later
        </span>
        <h1 className="mt-2 font-serif text-4xl text-stone-900">Your Wishlist</h1>
      </div>
      <WishlistClient />
    </div>
  );
}
