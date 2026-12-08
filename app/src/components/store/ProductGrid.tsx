import { ProductCard } from "@/components/store/ProductCard";
import type { ProductDTO } from "@/types";

export function ProductGrid({ products }: { products: ProductDTO[] }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  );
}
