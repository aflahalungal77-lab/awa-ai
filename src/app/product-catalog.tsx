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
    <section>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.18em] text-[var(--muted)]">Shop the collection</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{featuredOnly ? "Popular products" : "All products"}</h2>
          <p className="mt-2 text-sm text-[var(--muted)]">Explore products from the Praymart catalogue.</p>
        </div>
        {featuredOnly && <Link href="/products" className="text-sm font-semibold text-[var(--accent)]">View all products →</Link>}
      </div>

      {!featuredOnly && (
        <div className="mt-6 space-y-3">
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products…" aria-label="Search products" className="w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none focus:border-[var(--accent)]" />
          <div className="flex gap-2 overflow-x-auto pb-1">
            <button onClick={() => setCategory("all")} className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold ${category === "all" ? "bg-[var(--accent)] text-white" : "border border-[var(--line)] bg-white"}`}>All</button>
            {categories.map((item) => <button key={item.id} onClick={() => setCategory(item.id)} className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold ${category === item.id ? "bg-[var(--accent)] text-white" : "border border-[var(--line)] bg-white"}`}>{item.name}</button>)}
          </div>
        </div>
      )}

      {loading ? (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{Array.from({ length: featuredOnly ? 4 : 8 }).map((_, index) => <div key={index} className="h-64 animate-pulse rounded-2xl bg-white" />)}</div>
      ) : error ? (
        <p className="mt-6 rounded-2xl border border-[var(--line)] bg-white p-5 text-sm text-[var(--muted)]">{error}</p>
      ) : visibleProducts.length ? (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {visibleProducts.map((product) => (
            <article key={product.id} className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white transition hover:-translate-y-0.5 hover:shadow-md">
              <Link href="/storefront" aria-label={`View ${product.name}`}>
                {product.image_path ? <img src={product.image_path} alt={product.name} loading="lazy" className="h-36 w-full bg-[var(--background)] object-cover sm:h-48" /> : <div className="flex h-36 items-center justify-center bg-[var(--accent-soft)] text-4xl text-[var(--accent)] sm:h-48">✳</div>}
                <div className="p-3 sm:p-4">
                  <h3 className="line-clamp-1 text-sm font-semibold sm:text-base">{product.name}</h3>
                  {product.description && <p className="mt-1 line-clamp-2 min-h-8 text-xs leading-4 text-[var(--muted)]">{product.description}</p>}
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <p className="text-sm font-bold">₹{Number(product.price).toLocaleString("en-IN")} <span className="text-[10px] font-normal text-[var(--muted)]">/ {product.unit}</span></p>
                    <span className={`text-[10px] font-medium ${product.stock > 0 ? "text-emerald-700" : "text-rose-600"}`}>{product.stock > 0 ? "In stock" : "Sold out"}</span>
                  </div>
                </div>
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-[var(--line)] bg-white p-8 text-center">
          <p className="font-semibold">No products found</p>
          <p className="mt-2 text-sm text-[var(--muted)]">{products.length ? "Try another search or category." : "Products will appear here once the store owner adds them."}</p>
        </div>
      )}
    </section>
  );
}
