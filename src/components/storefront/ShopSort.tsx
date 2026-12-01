"use client";

import { useRouter } from "next/navigation";

export function ShopSort({ value }: { value: string }) {
  const router = useRouter();
  return (
    <div className="flex items-center gap-2">
      <span className="hidden text-[10px] uppercase tracking-[0.16em] text-muted sm:inline">
        Sort
      </span>
      <select
        value={value}
        onChange={(event) => {
          const url = new URL(window.location.href);
          url.searchParams.set("sort", event.target.value);
          router.push(`${url.pathname}?${url.searchParams.toString()}`);
        }}
        className="!w-auto !py-2 text-xs"
        aria-label="Sort products"
      >
        <option value="featured">Featured</option>
        <option value="price-asc">Price: Low to High</option>
        <option value="price-desc">Price: High to Low</option>
        <option value="name">Name A–Z</option>
      </select>
    </div>
  );
}
