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
    <section className="pt-7 sm:pt-10">
      <div className="flex flex-col gap-3 border-b border-[#dceeed] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="pray-section-kicker">A few good picks</p>
          <h2 className="mt-2 text-2xl font-black tracking-[-.05em] sm:text-3xl">{featuredOnly ? "Shop the collection" : "All products"}</h2>
          <p className="mt-1 text-xs text-[var(--muted)] sm:text-sm">Simple finds. Clear prices. Easy shopping.</p>
        </div>
        {featuredOnly && <Link href="/products" className="w-fit rounded-full border border-[#cfe5e2] bg-white px-4 py-2.5 text-xs font-bold transition hover:border-[#55d5cf] hover:bg-[#eafffb]">View all products <span className="ml-1">→</span></Link>}
      </div>

      {!featuredOnly && (
        <div className="mt-5 space-y-3">
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products…" aria-label="Search products" className="pray-input px-4 py-3.5 text-sm" />
          <div className="flex gap-2 overflow-x-auto pb-1">
            <button onClick={() => setCategory("all")} className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition ${category === "all" ? "border-[#142c2a] bg-[#142c2a] text-white" : "border-[#dceeed] bg-white hover:border-[#5bd8d2]"}`}>All</button>
            {categories.map((item) => <button key={item.id} onClick={() => setCategory(item.id)} className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition ${category === item.id ? "border-[#142c2a] bg-[#142c2a] text-white" : "border-[#dceeed] bg-white hover:border-[#5bd8d2]"}`}>{item.name}</button>)}
          </div>
        </div>
      )}

      {loading ? (
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">{Array.from({ length: featuredOnly ? 8 : 10 }).map((_, index) => <div key={index} className="aspect-[.82] animate-pulse rounded-[19px] bg-[#e5f6f3]" />)}</div>
      ) : error ? (
        <p className="pray-panel mt-5 p-5 text-sm text-[var(--muted)]">{error}</p>
      ) : visibleProducts.length ? (
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
          {visibleProducts.map((product) => (
            <article key={product.id} className="pray-product-card group">
              <Link href="/ask-ai" aria-label={`Ask about ${product.name}`} className="block">
                <div className="pray-product-image relative aspect-[.86] overflow-hidden">
                  {product.image_path ? <img src={product.image_path} alt={product.name} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.035]" /> : <div className="grid h-full place-items-center text-5xl font-black text-[#8ddbd4]">P</div>}
                  {product.stock <= 0 && <span className="absolute bottom-2 left-2 rounded-full bg-[#142c2a] px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide text-white">Sold out</span>}
                </div>
                <div className="px-3 pb-3 pt-3 sm:px-3.5">
                  <h3 className="line-clamp-2 min-h-9 text-xs font-semibold leading-4 text-[#243b39] sm:text-sm">{product.name}</h3>
                  <p className="mt-2 text-base font-black tracking-tight text-[#102321] sm:text-lg">₹{Number(product.price).toLocaleString("en-IN")} <span className="text-[10px] font-medium text-[var(--muted)]">/ {product.unit}</span></p>
                  {product.stock > 0 && <p className="mt-1.5 flex items-center gap-1.5 text-[10px] font-semibold text-[#18856f]"><span className="h-1.5 w-1.5 rounded-full bg-[#36b991]" /> Available</p>}
                </div>
              </Link>
              <div className="px-2.5 pb-3 sm:px-3">
                <Link href="/ask-ai" className="pray-product-action block py-2 text-center text-[10px] font-bold sm:text-xs">Ask about product <span className="ml-1">↗</span></Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="pray-panel mt-5 p-8 text-center">
          <p className="font-bold">No products found</p>
          <p className="mt-2 text-sm text-[var(--muted)]">{products.length ? "Try another search or category." : "Products will appear here once the store owner adds them."}</p>
        </div>
      )}
    </section>
  );
}
