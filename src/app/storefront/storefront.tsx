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
    const params = new URLSearchParams(window.location.search);
    const initialAsk = params.get("ask");
    if (initialAsk) setMessage(initialAsk);
  }, []);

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
    <main className="min-h-screen bg-[var(--background)] px-3 py-4 sm:px-6 sm:py-6">
      <div className="mx-auto max-w-7xl">
        <header className="pray-header sticky top-0 z-20 flex items-center justify-between rounded-2xl px-4 py-3">
          <a href="/" className="flex items-center gap-2" aria-label="Praymart home">
            <span className="pray-brand-mark">pm</span>
            <span className="pray-brand-name">pray<br />mart</span>
          </a>
          <span className="rounded-full bg-[#ddfaf6] px-4 py-2 text-[10px] font-black uppercase tracking-[.12em] text-[#126c68]">AWA AI assistant</span>
        </header>

        <section className="mx-auto grid max-w-6xl gap-5 py-5 lg:grid-cols-[.72fr_1.28fr] lg:py-8">
          <div className="space-y-4">
            <div className="pray-hero p-5 sm:p-7">
              <p className="text-[10px] font-black uppercase tracking-[.2em]">Your shopping helper</p>
              <h1 className="mt-3 text-3xl font-black leading-[1.05] tracking-[-.05em] sm:text-4xl">What are you looking for?</h1>
              <p className="mt-3 text-sm leading-6 text-black/70">Chat naturally in Malayalam, Manglish or English. Relevant products appear right in the conversation.</p>
            </div>
            <div className="pray-panel p-4">
              <p className="text-[10px] font-black uppercase tracking-[.15em] text-[var(--muted)]">Browse categories</p>
              <div className="mt-3 flex flex-wrap gap-2">{categories.map((item) => <span key={item.id} className="border border-black/15 px-3 py-2 text-xs font-semibold">{item.name}</span>)}</div>
              <p className="mt-4 text-xs text-[var(--muted)]">{catalogLoading ? "Loading catalogue…" : `${products.length} products available in the catalogue.`}</p>
              {error && <p className="mt-2 text-xs text-amber-700">{error}</p>}
            </div>
            {cartItems.length > 0 && (
              <div className="pray-panel p-4">
                <div className="flex items-center justify-between"><h2 className="font-black">Your cart</h2><span className="text-sm font-black">₹{cartTotal.toFixed(2)}</span></div>
                <div className="mt-3 space-y-2">{cartItems.map(({ product, quantity }) => <div key={product.id} className="flex items-center justify-between gap-2 border-b border-black/5 py-2 text-xs"><span className="min-w-0 truncate">{product.name}</span><div className="flex items-center gap-3"><button onClick={() => changeQuantity(product, -1)} aria-label={`Remove one ${product.name}`}>−</button><span className="min-w-4 text-center font-bold">{quantity}</span><button onClick={() => changeQuantity(product, 1)} disabled={quantity >= product.stock} aria-label={`Add one ${product.name}`} className="disabled:opacity-40">+</button></div><span className="font-bold">₹{(Number(product.price) * quantity).toFixed(2)}</span></div>)}</div>
                <button onClick={checkout} disabled={!whatsappNumber} className="pray-button mt-4 w-full px-4 py-3 text-sm disabled:opacity-40">{whatsappNumber ? "Order via WhatsApp" : "WhatsApp checkout not configured"}</button>
              </div>
            )}
          </div>

          <aside className="pray-panel flex min-h-[590px] flex-col overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#e5efed] bg-white px-4 py-3.5">
              <div><h2 className="text-sm font-black">AWA AI Assistant</h2><p className="text-[11px] text-[var(--muted)]">Replies in your language</p></div>
              <span className="h-2 w-2 bg-emerald-500" />
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto bg-[#f5fcfb] p-3 sm:p-5" aria-live="polite">
              {messages.map((item, index) => (
                <div key={index} className={item.role === "user" ? "ml-auto max-w-[88%] rounded-2xl rounded-br-md bg-gradient-to-br from-[#73eee8] to-[#b5fff0] p-3 text-sm leading-6 text-[#102321]" : "max-w-[98%] rounded-2xl rounded-bl-md border border-[#e5efed] bg-white p-3 text-sm leading-6 shadow-sm"}>
                  <p className="whitespace-pre-wrap">{item.content}</p>
                  {item.role === "assistant" && item.productIds?.length ? (
                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {item.productIds.map((id) => {
                        const product = productMap.get(id);
                        if (!product) return null;
                        const quantity = cart[product.id]?.quantity ?? 0;
                        return (
                          <article key={product.id} className="min-w-0 overflow-hidden rounded-xl border border-[#e5efed] bg-white shadow-sm">
                            <div className="flex gap-2 p-2">
                              {product.image_path ? <img src={product.image_path} alt={product.name} loading="lazy" decoding="async" className="h-20 w-20 shrink-0 rounded-lg bg-[#eafffb] object-cover" /> : <div className="grid h-20 w-20 shrink-0 place-items-center rounded-lg bg-[#eafffb] text-2xl font-black">P</div>}
                              <div className="min-w-0 flex-1 py-1">
                                <h3 className="line-clamp-2 text-xs font-bold leading-4">{product.name}</h3>
                                <p className="mt-1 text-sm font-black">₹{Number(product.price).toLocaleString("en-IN")} <span className="text-[10px] font-normal text-[var(--muted)]">/ {product.unit}</span></p>
                                <span className={`text-[10px] ${product.stock > 0 ? "text-emerald-700" : "text-rose-600"}`}>{product.stock > 0 ? "In stock" : "Out of stock"}</span>
                              </div>
                            </div>
                            {product.stock > 0 && <div className="flex items-center justify-between border-t border-black/10 px-2 py-2">
                              <span className="text-[10px] font-semibold text-[var(--muted)]">{quantity > 0 ? `Subtotal ₹${(Number(product.price) * quantity).toFixed(2)}` : "Add to cart"}</span>
                              {quantity === 0 ? <button onClick={() => changeQuantity(product, 1)} className="pray-button px-4 py-1.5 text-[11px]">ADD +</button> :
                                <div className="flex items-center gap-3 rounded-full bg-[#e1f9f5] px-3 py-1"><button onClick={() => changeQuantity(product, -1)} aria-label={`Decrease ${product.name}`}>−</button><span className="min-w-3 text-center text-xs font-bold">{quantity}</span><button onClick={() => changeQuantity(product, 1)} disabled={quantity >= product.stock} aria-label={`Increase ${product.name}`} className="disabled:opacity-40">+</button></div>}
                            </div>}
                          </article>
                        );
                      })}
                      {item.productIds.some((id) => productMap.has(id)) && <p className="col-span-full text-[10px] text-[var(--muted)]">Add products to your cart, then place one WhatsApp order.</p>}
                    </div>
                  ) : null}
                </div>
              ))}
              {loading && <p className="text-xs text-[var(--muted)]">AWA AI is thinking…</p>}
            </div>
            <form onSubmit={sendMessage} className="flex gap-2 border-t border-[#e5efed] bg-white p-3">
              <input value={message} onChange={(event) => setMessage(event.target.value)} maxLength={1200} placeholder="Type in Malayalam or English…" className="pray-input min-w-0 flex-1 px-3 py-3 text-sm" aria-label="Your message" />
              <button disabled={loading || !message.trim()} className="pray-button px-5 py-3 text-sm disabled:opacity-40">Send ↗</button>
            </form>
          </aside>
        </section>
      </div>
    </main>
  );
}
