"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type Category = { id: string; name: string; slug: string };
type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  unit: string;
  stock: number;
  image_path: string | null;
  category_id: string | null;
};

export default function ProductCatalog({ featuredOnly = false }: { featuredOnly?: boolean }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/catalog")
      .then(async (response) => {
        if (!response.ok) throw new Error("Products are temporarily unavailable.");
        return response.json();
      })
      .then((data) => {
        if (!active) return;
        setProducts(data.products ?? []);
        setCategories(data.categories ?? []);
      })
      .catch((reason) => {
        if (active) setError(reason instanceof Error ? reason.message : "Unable to load products.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const visibleProducts = useMemo(() => {
    const filtered = products.filter((product) => {
      const matchesQuery = `${product.name} ${product.description ?? ""}`.toLowerCase().includes(query.toLowerCase());
      const matchesCategory = category === "all" || product.category_id === category;
      return matchesQuery && matchesCategory;
    });
    return featuredOnly ? filtered.slice(0, 8) : filtered;
  }, [products, query, category, featuredOnly]);

  return (
    <section className="pt-5 sm:pt-8">
      <div className="flex flex-col gap-3 border-b border-black/10 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[.2em] text-[var(--muted)]">Made for your everyday</p>
          <h2 className="mt-1 text-2xl font-black tracking-[-.04em] sm:text-3xl">{featuredOnly ? "Popular products" : "Explore all products"}</h2>
          <p className="mt-1 text-xs text-[var(--muted)] sm:text-sm">Find something you’ll love at Praymart.</p>
        </div>
        {featuredOnly && <Link href="/products" className="w-fit border-b-2 border-black pb-1 text-xs font-bold">View all products →</Link>}
      </div>

      {!featuredOnly && (
        <div className="mt-5 space-y-3">
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products…" aria-label="Search products" className="w-full border border-black/15 bg-white px-4 py-3.5 text-sm outline-none transition focus:border-black" />
          <div className="flex gap-2 overflow-x-auto pb-1">
            <button onClick={() => setCategory("all")} className={`shrink-0 border px-4 py-2 text-xs font-bold transition ${category === "all" ? "border-black bg-black text-white" : "border-black/15 bg-white hover:border-black"}`}>All</button>
            {categories.map((item) => <button key={item.id} onClick={() => setCategory(item.id)} className={`shrink-0 border px-4 py-2 text-xs font-bold transition ${category === item.id ? "border-black bg-black text-white" : "border-black/15 bg-white hover:border-black"}`}>{item.name}</button>)}
          </div>
        </div>
      )}

      {loading ? (
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">{Array.from({ length: featuredOnly ? 8 : 10 }).map((_, index) => <div key={index} className="aspect-[.78] animate-pulse bg-[#e8f5f5]" />)}</div>
      ) : error ? (
        <p className="mt-5 border border-black/10 bg-white p-5 text-sm text-[var(--muted)]">{error}</p>
      ) : visibleProducts.length ? (
        <div className="mt-5 grid grid-cols-2 gap-x-2 gap-y-5 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-7 lg:grid-cols-4 xl:grid-cols-5">
          {visibleProducts.map((product) => (
            <article key={product.id} className="group min-w-0 bg-white">
              <Link href="/ask-ai" aria-label={`Ask about ${product.name}`} className="block">
                <div className="relative aspect-[.82] overflow-hidden bg-[#eaffff]">
                  {product.image_path ? <img src={product.image_path} alt={product.name} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.025]" /> : <div className="grid h-full place-items-center text-5xl font-black text-[#9bdada]">P</div>}
                  {product.stock <= 0 && <span className="absolute bottom-2 left-2 bg-black px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-white">Sold out</span>}
                </div>
                <div className="px-2 pb-2 pt-3 sm:px-3">
                  <h3 className="line-clamp-2 min-h-9 text-xs font-semibold leading-4 sm:text-sm">{product.name}</h3>
                  <p className="mt-2 text-base font-black tracking-tight sm:text-lg">₹{Number(product.price).toLocaleString("en-IN")} <span className="text-[10px] font-medium text-[var(--muted)]">/ {product.unit}</span></p>
                  {product.stock > 0 && <p className="mt-1 text-[10px] font-medium text-emerald-700">In stock</p>}
                </div>
              </Link>
              <Link href="/ask-ai" className="mx-2 mb-2 block border border-black px-2 py-2 text-center text-[10px] font-bold transition hover:bg-black hover:text-white sm:mx-3 sm:text-xs">Ask AI about this</Link>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-5 border border-dashed border-black/20 bg-white p-8 text-center">
          <p className="font-bold">No products found</p>
          <p className="mt-2 text-sm text-[var(--muted)]">{products.length ? "Try another search or category." : "Products will appear here once the store owner adds them."}</p>
        </div>
      )}
    </section>
  );
}
