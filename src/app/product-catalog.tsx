"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type Category = { id: string; name: string; slug: string };
type Product = {
  id: string; name: string; description: string | null; price: number;
  unit: string; stock: number; image_path: string | null; category_id: string | null;
};
type CartEntry = { product: Product; quantity: number };

const CART_KEY = "praymart-cart-v1";

export default function ProductCatalog({ featuredOnly = false }: { featuredOnly?: boolean }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cart, setCart] = useState<Record<string, CartEntry>>({});
  const [whatsappNumber, setWhatsappNumber] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      if (saved) setCart(JSON.parse(saved));
    } catch { /* Ignore an invalid local cart and start fresh. */ }
  }, []);

  useEffect(() => {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch { /* Cart still works for this page session. */ }
    window.dispatchEvent(new Event("praymart-cart-updated"));
  }, [cart]);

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
        setWhatsappNumber(data.settings?.whatsapp_number ?? "");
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

  const cartItems = Object.values(cart);
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cartItems.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);

  function addToCart(product: Product) {
    if (product.stock < 1) return;
    setCart((current) => {
      const oldQty = current[product.id]?.quantity ?? 0;
      if (oldQty >= product.stock) return current;
      return { ...current, [product.id]: { product, quantity: oldQty + 1 } };
    });
  }

  function changeQuantity(product: Product, delta: number) {
    setCart((current) => {
      const next = { ...current };
      const quantity = (next[product.id]?.quantity ?? 0) + delta;
      if (quantity <= 0) delete next[product.id];
      else if (quantity <= product.stock) next[product.id] = { product, quantity };
      return next;
    });
  }

  function checkout() {
    if (!whatsappNumber || !cartItems.length) return;
    const lines = cartItems.map(({ product, quantity }) => `${product.name} x ${quantity} = ₹${(Number(product.price) * quantity).toFixed(2)}`);
    const orderText = `Hello! I would like to place an order:\n${lines.join("\n")}\n\nTotal: ₹${cartTotal.toFixed(2)}`;
    window.open(`https://wa.me/${whatsappNumber.replace(/\\D/g, "")}?text=${encodeURIComponent(orderText)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <section className="pt-7 sm:pt-10">
      <div className="flex flex-col gap-3 border-b border-[#dceeed] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="pray-section-kicker">A few good picks</p>
          <h2 className="mt-2 text-2xl font-black tracking-[-.05em] sm:text-3xl">{featuredOnly ? "Shop the collection" : "All products"}</h2>
          <p className="mt-1 text-xs text-[var(--muted)] sm:text-sm">Simple finds. Clear prices. Easy shopping.</p>
        </div>
        <div className="flex items-center gap-2">
          {cartCount > 0 && <span className="rounded-full bg-[#dcfaf5] px-3 py-2 text-xs font-extrabold text-[#126c68]">{cartCount} in cart · ₹{cartTotal.toFixed(2)}</span>}
          {featuredOnly && <Link href="/products" className="w-fit rounded-full border border-[#cfe5e2] bg-white px-4 py-2.5 text-xs font-bold transition hover:border-[#55d5cf] hover:bg-[#eafffb]">View all <span className="ml-1">→</span></Link>}
        </div>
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
          {visibleProducts.map((product) => {
            const quantity = cart[product.id]?.quantity ?? 0;
            const askHref = `/ask-ai?ask=${encodeURIComponent(`Tell me about ${product.name}. Is it available and what are its details?`)}`;
            return (
              <article key={product.id} className="pray-product-card group">
                <Link href={askHref} aria-label={`Ask about ${product.name}`} className="block">
                  <div className="pray-product-image relative aspect-[.86] overflow-hidden">
                    {product.image_path ? <img src={product.image_path} alt={product.name} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.035]" /> : <div className="grid h-full place-items-center text-5xl font-black text-[#8ddbd4]">P</div>}
                    {product.stock <= 0 && <span className="absolute bottom-2 left-2 rounded-full bg-[#142c2a] px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide text-white">Sold out</span>}
                  </div>
                  <div className="px-3 pb-2 pt-3 sm:px-3.5">
                    <h3 className="line-clamp-2 min-h-9 text-xs font-semibold leading-4 text-[#243b39] sm:text-sm">{product.name}</h3>
                    <p className="mt-2 text-base font-black tracking-tight text-[#102321] sm:text-lg">₹{Number(product.price).toLocaleString("en-IN")} <span className="text-[10px] font-medium text-[var(--muted)]">/ {product.unit}</span></p>
                    {product.stock > 0 && <p className="mt-1.5 flex items-center gap-1.5 text-[10px] font-semibold text-[#18856f]"><span className="h-1.5 w-1.5 rounded-full bg-[#36b991]" /> Available</p>}
                  </div>
                </Link>
                <div className="grid grid-cols-2 gap-1.5 px-2.5 pb-3 sm:gap-2 sm:px-3">
                  <button type="button" onClick={() => addToCart(product)} disabled={product.stock < 1 || quantity >= product.stock} className="rounded-full bg-[#122a28] px-2 py-2.5 text-[10px] font-extrabold text-white transition hover:bg-[#087f7b] disabled:cursor-not-allowed disabled:bg-[#dce8e6] disabled:text-[#72817f] sm:text-xs">
                    {quantity > 0 ? `In cart · ${quantity}` : product.stock < 1 ? "Sold out" : "Add to cart +"}
                  </button>
                  <Link href={askHref} className="pray-product-action flex items-center justify-center px-2 py-2.5 text-[10px] font-bold sm:text-xs">Ask AI ↗</Link>
                </div>
                {quantity > 0 && <div className="flex items-center justify-between border-t border-[#edf3f2] px-3 py-2 text-xs">
                  <span className="font-semibold text-[var(--muted)]">₹{(Number(product.price) * quantity).toFixed(2)}</span>
                  <div className="flex items-center gap-3 rounded-full bg-[#e5faf6] px-2.5 py-1"><button type="button" onClick={() => changeQuantity(product, -1)} aria-label={`Remove one ${product.name}`}>−</button><b>{quantity}</b><button type="button" onClick={() => changeQuantity(product, 1)} disabled={quantity >= product.stock} aria-label={`Add one ${product.name}`} className="disabled:opacity-40">+</button></div>
                </div>}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="pray-panel mt-5 p-8 text-center">
          <p className="font-bold">No products found</p>
          <p className="mt-2 text-sm text-[var(--muted)]">{products.length ? "Try another search or category." : "Products will appear here once the store owner adds them."}</p>
        </div>
      )}

      {cartItems.length > 0 && (
        <div id="cart" className="pray-panel mt-7 flex scroll-mt-24 flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div><p className="text-sm font-extrabold">Your cart · {cartCount} items</p><p className="mt-1 text-xs text-[var(--muted)]">{cartItems.map((item) => `${item.product.name} × ${item.quantity}`).join(" · ")}</p></div>
          <div className="flex items-center justify-between gap-4 sm:justify-end"><span className="text-lg font-black">₹{cartTotal.toFixed(2)}</span><button type="button" onClick={checkout} disabled={!whatsappNumber} className="pray-button px-5 py-3 text-xs disabled:opacity-40">{whatsappNumber ? "Order on WhatsApp ↗" : "WhatsApp not set"}</button></div>
        </div>
      )}
    </section>
  );
}
