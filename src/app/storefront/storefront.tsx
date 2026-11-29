"use client";

import { FormEvent, useEffect, useState } from "react";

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
type Message = { role: "user" | "assistant"; content: string };
type CartLine = { product: Product; quantity: number };

export default function Storefront() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<Record<string, CartLine>>({});
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hi! I'm AWA AI. Ask me about products, prices or availability." },
  ]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/catalog")
      .then(async (res) => {
        if (!res.ok) throw new Error("Catalogue is not available yet.");
        return res.json();
      })
      .then((data) => {
        setCategories(data.categories ?? []);
        setProducts(data.products ?? []);
        setWhatsappNumber(data.settings?.whatsapp_number ?? "");
      })
      .catch((err) => setError(err.message))
      .finally(() => setCatalogLoading(false));
  }, []);

  const cartItems = Object.values(cart);
  const cartTotal = cartItems.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);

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
    const text = `Hello! I would like to place an order:\\n${lines.join("\\n")}\\n\\nTotal: ₹${cartTotal.toFixed(2)}`;
    const phone = whatsappNumber.replace(/\\D/g, "");
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  }

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = message.trim();
    if (!text || loading) return;
    const nextMessages: Message[] = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setMessage("");
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history: nextMessages.slice(-8, -1) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Unable to reach the assistant.");
      setMessages((current) => [...current, { role: "assistant", content: data.answer }]);
    } catch (err) {
      const reason = err instanceof Error ? err.message : "Something went wrong.";
      setMessages((current) => [...current, { role: "assistant", content: reason }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen px-4 py-6 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between border-b border-[var(--line)] pb-5">
          <a href="/" className="text-xl font-bold tracking-tight">awa<span className="text-[var(--accent)]">.</span>ai</a>
          <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent)]">AI shopping assistant</span>
        </header>

        <section className="grid gap-7 py-8 lg:grid-cols-[1.1fr_.9fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.18em] text-[var(--muted)]">Explore the catalogue</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Find what you need, with a little help from AI.</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--muted)]">Browse available products or ask AWA AI to help you choose. Product details come from the live business catalogue.</p>

            <div className="mt-7 flex flex-wrap gap-2">
              {categories.map((category) => <span key={category.id} className="rounded-full border border-[var(--line)] bg-white px-3 py-1.5 text-xs font-medium">{category.name}</span>)}
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {catalogLoading ? <p className="text-sm text-[var(--muted)]">Loading products…</p> :
                products.length ? products.map((product) => (
                  <article key={product.id} className="rounded-2xl border border-[var(--line)] bg-white p-4">
                    {product.image_path ? <img src={product.image_path} alt={product.name} className="mb-3 h-36 w-full rounded-xl object-cover" /> :
                      <div className="mb-3 flex h-36 items-center justify-center rounded-xl bg-[var(--background)] text-3xl text-[var(--muted)]">✳</div>}
                    <h2 className="font-semibold">{product.name}</h2>
                    {product.description && <p className="mt-1 line-clamp-2 text-xs leading-5 text-[var(--muted)]">{product.description}</p>}
                    <div className="mt-3 flex items-center justify-between">
                      <span className="font-semibold">₹{Number(product.price).toLocaleString("en-IN")} <span className="text-xs font-normal text-[var(--muted)]">/ {product.unit}</span></span>
                      <div className="flex items-center gap-2"><span className="text-xs text-[var(--muted)]">{product.stock > 0 ? `${product.stock} available` : "Out of stock"}</span><button disabled={product.stock < 1} onClick={() => changeQuantity(product, 1)} className="rounded-lg bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent)] disabled:opacity-40">Add</button></div>
                    </div>
                  </article>
                )) : <div className="rounded-2xl border border-dashed border-[var(--line)] p-6 text-sm text-[var(--muted)] sm:col-span-2">No products have been added yet. The owner can add products from the dashboard.</div>}
            </div>
            {cartItems.length > 0 && <div className="mt-5 rounded-2xl border border-[var(--line)] bg-white p-4"><div className="flex items-center justify-between"><h2 className="font-semibold">Your cart</h2><span className="text-sm font-semibold">₹{cartTotal.toFixed(2)}</span></div><div className="mt-3 space-y-2">{cartItems.map(({product,quantity})=><div key={product.id} className="flex items-center justify-between text-sm"><span>{product.name}</span><div className="flex items-center gap-3"><button onClick={()=>changeQuantity(product,-1)} aria-label={`Remove one ${product.name}`}>−</button><span>{quantity}</span><button onClick={()=>changeQuantity(product,1)} disabled={quantity >= product.stock} aria-label={`Add one ${product.name}`}>+</button></div></div>)}</div><button onClick={checkout} disabled={!whatsappNumber} className="mt-4 w-full rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">{whatsappNumber ? "Checkout on WhatsApp" : "WhatsApp checkout not configured"}</button></div>}
            {error && <p className="mt-3 text-xs text-amber-700">{error}</p>}
          </div>

          <aside className="flex min-h-[520px] flex-col rounded-3xl border border-[var(--line)] bg-white p-4 shadow-sm sm:p-5">
            <div className="flex items-center justify-between border-b border-[var(--line)] pb-4">
              <div><h2 className="font-semibold">Ask AWA AI</h2><p className="mt-1 text-xs text-[var(--muted)]">Product-aware shopping help</p></div>
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto py-5" aria-live="polite">
              {messages.map((item, index) => (
                <div key={index} className={item.role === "user" ? "ml-auto max-w-[88%] rounded-2xl rounded-tr-sm bg-[var(--accent)] p-3.5 text-sm leading-6 text-white" : "max-w-[92%] whitespace-pre-wrap rounded-2xl rounded-tl-sm bg-[var(--background)] p-3.5 text-sm leading-6"}>{item.content}</div>
              ))}
              {loading && <p className="text-xs text-[var(--muted)]">AWA AI is thinking…</p>}
            </div>
            <form onSubmit={sendMessage} className="flex gap-2 border-t border-[var(--line)] pt-4">
              <input value={message} onChange={(event) => setMessage(event.target.value)} maxLength={1200} placeholder="Ask about products…" className="min-w-0 flex-1 rounded-xl border border-[var(--line)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[var(--accent)]" aria-label="Your message" />
              <button disabled={loading || !message.trim()} className="rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50" aria-label="Send message">Send</button>
            </form>
          </aside>
        </section>
      </div>
    </main>
  );
}
