"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type Category = { id: string; name: string; slug: string };
type Product = {
  id: string; name: string; description: string | null; price: number;
  unit: string; stock: number; image_path: string | null; category_id: string | null;
};
type Message = { role: "user" | "assistant"; content: string; productIds?: string[] };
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
      .then(async (res) => { if (!res.ok) throw new Error("Catalogue is not available yet."); return res.json(); })
      .then((data) => {
        setCategories(data.categories ?? []); setProducts(data.products ?? []);
        setWhatsappNumber(data.settings?.whatsapp_number ?? "");
      })
      .catch((err) => setError(err.message))
      .finally(() => setCatalogLoading(false));
  }, []);

  const cartItems = Object.values(cart);
  const cartTotal = cartItems.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);
  const productMap = useMemo(() => new Map(products.map((item) => [item.id, item])), [products]);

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
    const phone = whatsappNumber.replace(/\D/g, "");
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(orderText)}`, "_blank", "noopener,noreferrer");
  }

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = message.trim();
    if (!text || loading) return;
    const previous = messages;
    const nextMessages: Message[] = [...previous, { role: "user", content: text }];
    setMessages(nextMessages); setMessage(""); setLoading(true); setError("");
    try {
      const response = await fetch("/api/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history: previous.slice(-8).map(({ role, content }) => ({ role, content })) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Unable to reach the assistant.");
      setMessages((current) => [...current, {
        role: "assistant", content: data.answer,
        productIds: Array.isArray(data.productIds) ? data.productIds : [],
      }]);
    } catch (err) {
      const reason = err instanceof Error ? err.message : "Something went wrong.";
      setMessages((current) => [...current, { role: "assistant", content: reason }]);
    } finally { setLoading(false); }
  }

  return (
    <main className="min-h-screen px-4 py-6 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between border-b border-[var(--line)] pb-5">
          <a href="/" className="text-xl font-bold tracking-tight">Praymart<span className="text-[var(--accent)]">.</span></a>
          <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent)]">Ask AWA AI</span>
        </header>

        <section className="mx-auto grid max-w-5xl gap-7 py-7 lg:grid-cols-[.85fr_1.15fr]">
          <div className="space-y-4">
            <div><p className="text-xs font-semibold uppercase tracking-[.18em] text-[var(--muted)]">Your shopping helper</p>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">What are you looking for?</h1>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">Chat naturally in Malayalam, Manglish or English. Relevant products appear right in the conversation.</p>
            </div>
            <div className="flex flex-wrap gap-2">{categories.map((item) => <span key={item.id} className="rounded-full border border-[var(--line)] bg-white px-3 py-1.5 text-xs font-medium">{item.name}</span>)}</div>
            {catalogLoading ? <p className="text-sm text-[var(--muted)]">Loading catalogue…</p> : <p className="text-xs text-[var(--muted)]">{products.length} products available in the catalogue.</p>}
            {error && <p className="text-xs text-amber-700">{error}</p>}
            {cartItems.length > 0 && (
              <div className="rounded-2xl border border-[var(--line)] bg-white p-4">
                <div className="flex items-center justify-between"><h2 className="font-semibold">Your cart</h2><span className="text-sm font-bold">₹{cartTotal.toFixed(2)}</span></div>
                <div className="mt-3 space-y-2">{cartItems.map(({ product, quantity }) => <div key={product.id} className="flex items-center justify-between gap-2 text-sm"><span className="min-w-0 truncate">{product.name}</span><div className="flex items-center gap-3"><button onClick={() => changeQuantity(product, -1)} aria-label={`Remove one ${product.name}`}>−</button><span className="min-w-4 text-center">{quantity}</span><button onClick={() => changeQuantity(product, 1)} disabled={quantity >= product.stock} aria-label={`Add one ${product.name}`} className="disabled:opacity-40">+</button></div><span className="font-medium">₹{(Number(product.price) * quantity).toFixed(2)}</span></div>)}</div>
                <button onClick={checkout} disabled={!whatsappNumber} className="mt-4 w-full rounded-xl bg-[#16834a] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">{whatsappNumber ? "Order via WhatsApp" : "WhatsApp checkout not configured"}</button>
              </div>
            )}
          </div>

          <aside className="flex min-h-[580px] flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-3">
              <div><h2 className="text-sm font-semibold">AWA AI Assistant</h2><p className="text-[11px] text-[var(--muted)]">Replies in your language</p></div>
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto p-3 sm:p-4" aria-live="polite">
              {messages.map((item, index) => (
                <div key={index} className={item.role === "user" ? "ml-auto max-w-[88%] rounded-2xl rounded-tr-sm bg-[var(--accent)] p-3 text-sm leading-6 text-white" : "max-w-[96%] rounded-2xl rounded-tl-sm bg-[var(--background)] p-3 text-sm leading-6"}>
                  <p className="whitespace-pre-wrap">{item.content}</p>
                  {item.role === "assistant" && item.productIds?.length ? (
                    <div className="mt-3 space-y-2">
                      {item.productIds.map((id) => {
                        const product = productMap.get(id);
                        if (!product) return null;
                        const quantity = cart[product.id]?.quantity ?? 0;
                        return (
                          <article key={product.id} className="flex gap-3 rounded-xl border border-[var(--line)] bg-white p-2.5">
                            {product.image_path ? <img src={product.image_path} alt={product.name} loading="lazy" className="h-20 w-20 shrink-0 rounded-lg bg-[var(--background)] object-cover" /> : <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-2xl text-[var(--accent)]">✳</div>}
                            <div className="min-w-0 flex-1">
                              <h3 className="line-clamp-1 text-xs font-semibold">{product.name}</h3>
                              <p className="mt-1 text-sm font-bold">₹{Number(product.price).toLocaleString("en-IN")} <span className="text-[10px] font-normal text-[var(--muted)]">/ {product.unit}</span></p>
                              <div className="mt-2 flex items-center justify-between gap-2">
                                <span className={`text-[10px] ${product.stock > 0 ? "text-emerald-700" : "text-rose-600"}`}>{product.stock > 0 ? "In stock" : "Out of stock"}</span>
                                {product.stock > 0 && (quantity === 0 ?
                                  <button onClick={() => changeQuantity(product, 1)} className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-[11px] font-semibold text-white">Add</button> :
                                  <div className="flex items-center gap-2 rounded-lg bg-[var(--accent-soft)] px-2 py-1"><button onClick={() => changeQuantity(product, -1)} aria-label={`Decrease ${product.name}`}>−</button><span className="min-w-3 text-center text-xs font-semibold">{quantity}</span><button onClick={() => changeQuantity(product, 1)} disabled={quantity >= product.stock} aria-label={`Increase ${product.name}`} className="disabled:opacity-40">+</button></div>
                                )}
                              </div>
                              {quantity > 0 && <p className="mt-1 text-[10px] font-medium text-[var(--muted)]">Subtotal: ₹{(Number(product.price) * quantity).toFixed(2)}</p>}
                            </div>
                          </article>
                        );
                      })}
                      {item.productIds.some((id) => productMap.has(id)) && <p className="text-[10px] text-[var(--muted)]">Add products to your cart, then place one WhatsApp order.</p>}
                    </div>
                  ) : null}
                </div>
              ))}
              {loading && <p className="text-xs text-[var(--muted)]">AWA AI is thinking…</p>}
            </div>
            <form onSubmit={sendMessage} className="flex gap-2 border-t border-[var(--line)] p-3">
              <input value={message} onChange={(event) => setMessage(event.target.value)} maxLength={1200} placeholder="Type in Malayalam or English…" className="min-w-0 flex-1 rounded-xl border border-[var(--line)] bg-[var(--background)] px-3 py-3 text-sm outline-none focus:border-[var(--accent)]" aria-label="Your message" />
              <button disabled={loading || !message.trim()} className="rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">Send</button>
            </form>
          </aside>
        </section>
      </div>
    </main>
  );
}
