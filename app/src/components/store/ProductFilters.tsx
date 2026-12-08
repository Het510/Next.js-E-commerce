"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";

interface ProductFiltersProps {
  categories: string[];
  subcategories: string[];
  brands: string[];
  current: {
    q: string;
    category: string;
    subcategory: string;
    brand: string;
    minPrice: string;
    maxPrice: string;
    sort: string;
  };
}

export function ProductFilters({
  categories,
  subcategories,
  brands,
  current,
}: ProductFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [q, setQ] = useState(current.q);
  const [minPrice, setMinPrice] = useState(current.minPrice);
  const [maxPrice, setMaxPrice] = useState(current.maxPrice);

  const pushFilters = (updates: Record<string, string>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value && value.trim()) {
        params.set(key, value.trim());
      } else {
        params.delete(key);
      }
    }
    params.delete("page"); // reset pagination on filter change
    const qs = params.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    pushFilters({ q, minPrice, maxPrice });
  };

  const hasActiveFilters = Boolean(
    current.q ||
      current.category ||
      current.subcategory ||
      current.brand ||
      current.minPrice ||
      current.maxPrice ||
      (current.sort && current.sort !== "newest")
  );

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-stone-900">
          <SlidersHorizontal className="h-4 w-4 text-amber-700" />
          <span>Filter &amp; Sort Catalog</span>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => {
              setQ("");
              setMinPrice("");
              setMaxPrice("");
              router.push("/products");
            }}
            className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-700 hover:bg-stone-200"
          >
            <X className="h-3.5 w-3.5" />
            Clear all
          </button>
        )}
      </div>

      <form
        onSubmit={handleSearchSubmit}
        className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6"
      >
        {/* Search */}
        <div className="lg:col-span-2">
          <label
            htmlFor="filter-search"
            className="mb-1.5 block text-xs font-medium text-stone-600"
          >
            Search
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              id="filter-search"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Name, brand, keyword..."
              className="w-full rounded-xl border border-stone-300 bg-stone-50 py-2 pl-9 pr-3 text-sm text-stone-900 focus:border-stone-900 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Category */}
        <div>
          <label
            htmlFor="filter-category"
            className="mb-1.5 block text-xs font-medium text-stone-600"
          >
            Category
          </label>
          <select
            id="filter-category"
            value={current.category}
            onChange={(e) =>
              pushFilters({ category: e.target.value, subcategory: "" })
            }
            className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:bg-white focus:outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Subcategory */}
        <div>
          <label
            htmlFor="filter-subcategory"
            className="mb-1.5 block text-xs font-medium text-stone-600"
          >
            Subcategory
          </label>
          <select
            id="filter-subcategory"
            value={current.subcategory}
            onChange={(e) => pushFilters({ subcategory: e.target.value })}
            className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:bg-white focus:outline-none"
          >
            <option value="">All Subcategories</option>
            {subcategories.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </div>

        {/* Brand */}
        <div>
          <label
            htmlFor="filter-brand"
            className="mb-1.5 block text-xs font-medium text-stone-600"
          >
            Brand
          </label>
          <select
            id="filter-brand"
            value={current.brand}
            onChange={(e) => pushFilters({ brand: e.target.value })}
            className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:bg-white focus:outline-none"
          >
            <option value="">All Brands</option>
            {brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        {/* Sort */}
        <div>
          <label
            htmlFor="filter-sort"
            className="mb-1.5 block text-xs font-medium text-stone-600"
          >
            Sort By
          </label>
          <select
            id="filter-sort"
            value={current.sort || "newest"}
            onChange={(e) => pushFilters({ sort: e.target.value })}
            className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:bg-white focus:outline-none"
          >
            <option value="newest">Newest Arrivals</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>

        {/* Price Range */}
        <div className="flex flex-wrap items-end gap-2 sm:col-span-2 lg:col-span-6">
          <div className="w-32">
            <label
              htmlFor="filter-min-price"
              className="mb-1 block text-xs font-medium text-stone-600"
            >
              Min Price ($)
            </label>
            <input
              id="filter-min-price"
              type="number"
              min={0}
              step="1"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="0"
              className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:bg-white focus:outline-none"
            />
          </div>
          <div className="w-32">
            <label
              htmlFor="filter-max-price"
              className="mb-1 block text-xs font-medium text-stone-600"
            >
              Max Price ($)
            </label>
            <input
              id="filter-max-price"
              type="number"
              min={0}
              step="1"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="2000"
              className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-stone-900 px-5 py-2 text-sm font-medium text-white transition hover:bg-stone-800"
          >
            Apply Filters
          </button>
        </div>
      </form>
    </div>
  );
}
