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
    { role: "assistant", content: "Hi! I'm AWA AI. What are you looking for today?" },
  ]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCart, setShowCart] = useState(false);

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
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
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
    <main className="flex h-[100dvh] min-h-[560px] flex-col bg-[#fbfdfd] text-[#172927]">
      <header className="sticky top-0 z-20 border-b border-[#e8efee] bg-white/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between px-4 py-3">
          <a href="/" className="flex items-center gap-2" aria-label="Praymart home">
            <span className="pray-brand-mark">pm</span><span className="pray-brand-name">pray<br />mart</span>
            <span className="ml-2 text-sm font-semibold text-[#344b48]">AWA AI</span>
          </a>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-[#81918e] sm:inline">{catalogLoading ? "Loading products…" : `${products.length} products`}</span>
            <button onClick={() => setShowCart(!showCart)} className="rounded-full border border-[#dce9e7] px-3.5 py-2 text-xs font-semibold hover:bg-[#f3faf8]">
              Cart{cartCount > 0 ? ` · ${cartCount}` : ""}
            </button>
          </div>
        </div>
      </header>

      {showCart && <div className="absolute right-4 top-[68px] z-30 w-[min(92vw,360px)] rounded-2xl border border-[#e2ecea] bg-white p-4 shadow-xl">
        <div className="flex items-center justify-between"><h2 className="font-bold">Your cart</h2><button onClick={() => setShowCart(false)} className="text-sm text-[#758783]">Close ×</button></div>
        {cartItems.length ? <>
          <div className="mt-3 max-h-64 space-y-2 overflow-y-auto">{cartItems.map(({ product, quantity }) => <div key={product.id} className="flex items-center justify-between gap-3 border-b border-[#edf2f1] py-2 text-xs"><span className="min-w-0 flex-1">{product.name}<span className="block text-[#84938f]">₹{Number(product.price).toFixed(2)} each</span></span><div className="flex items-center gap-2"><button onClick={() => changeQuantity(product,-1)} aria-label="Decrease quantity">−</button><b>{quantity}</b><button onClick={() => changeQuantity(product,1)} disabled={quantity >= product.stock} aria-label="Increase quantity">+</button></div></div>)}</div>
          <div className="mt-3 flex items-center justify-between font-bold"><span>Total</span><span>₹{cartTotal.toFixed(2)}</span></div>
          <button onClick={checkout} disabled={!whatsappNumber} className="pray-button mt-3 w-full px-4 py-3 text-sm disabled:opacity-40">{whatsappNumber ? "Continue via WhatsApp" : "WhatsApp checkout unavailable"}</button>
        </> : <p className="mt-3 text-sm text-[#81918e]">Your cart is empty.</p>}
      </div>}

      <section className="mx-auto flex w-full max-w-4xl min-h-0 flex-1 flex-col px-3 sm:px-5">
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-6 overflow-y-auto px-1 py-6 sm:px-3 sm:py-8" aria-live="polite">
            {messages.length === 1 && <div className="mx-auto mb-8 mt-10 max-w-xl text-center sm:mt-16">
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">What can I help you find?</h1>
              <p className="mt-2 text-sm text-[#82918e]">Ask about products, prices or availability.</p>
              {categories.length > 0 && <div className="mt-6 flex flex-wrap justify-center gap-2">{categories.slice(0,5).map(item=><button key={item.id} onClick={()=>setMessage(`Show me ${item.name}`)} className="rounded-full border border-[#e1eae8] bg-white px-3.5 py-2 text-xs text-[#536763] hover:border-[#9bcac3]">{item.name}</button>)}</div>}
            </div>}
            {messages.map((item, index) => (
              <div key={index} className={item.role === "user" ? "ml-auto max-w-[88%] rounded-3xl rounded-br-lg bg-[#e8f5f2] px-4 py-3 text-sm leading-6 text-[#18322e] sm:max-w-[78%]" : "max-w-[96%] text-sm leading-7 text-[#263b37] sm:max-w-[90%]"}>
                <p className="whitespace-pre-wrap">{item.content}</p>
                {item.role === "assistant" && item.productIds?.length ? (
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {item.productIds.map((id) => {
                      const product = productMap.get(id);
                      if (!product) return null;
                      const quantity = cart[product.id]?.quantity ?? 0;
                      return (
                        <article key={product.id} className="min-w-0 overflow-hidden rounded-2xl border border-[#e5eeec] bg-white">
                          <div className="flex gap-3 p-3">
                            {product.image_path ? <img src={product.image_path} alt={product.name} loading="lazy" decoding="async" className="h-20 w-20 shrink-0 rounded-xl bg-[#f1f8f6] object-cover" /> : <div className="grid h-20 w-20 shrink-0 place-items-center rounded-xl bg-[#f1f8f6] text-2xl font-bold">P</div>}
                            <div className="min-w-0 flex-1 py-1">
                              <h3 className="line-clamp-2 text-xs font-semibold leading-5">{product.name}</h3>
                              <p className="mt-1 text-sm font-bold">₹{Number(product.price).toLocaleString("en-IN")} <span className="text-[10px] font-normal text-[#85938f]">/ {product.unit}</span></p>
                              <span className={`text-[10px] ${product.stock > 0 ? "text-emerald-700" : "text-rose-600"}`}>{product.stock > 0 ? "In stock" : "Out of stock"}</span>
                            </div>
                          </div>
                          {product.stock > 0 && <div className="flex items-center justify-between border-t border-[#edf2f1] px-3 py-2">
                            <span className="text-[10px] text-[#81918e]">{quantity > 0 ? `Subtotal ₹${(Number(product.price) * quantity).toFixed(2)}` : "Add to cart"}</span>
                            {quantity === 0 ? <button onClick={() => changeQuantity(product, 1)} className="rounded-full bg-[#dff4ef] px-4 py-1.5 text-[11px] font-bold text-[#176c60]">Add +</button> :
                              <div className="flex items-center gap-3 rounded-full bg-[#eaf6f3] px-3 py-1"><button onClick={() => changeQuantity(product, -1)} aria-label={`Decrease ${product.name}`}>−</button><span className="min-w-3 text-center text-xs font-bold">{quantity}</span><button onClick={() => changeQuantity(product, 1)} disabled={quantity >= product.stock} aria-label={`Increase ${product.name}`} className="disabled:opacity-40">+</button></div>}
                          </div>}
                        </article>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            ))}
            {loading && <p className="text-xs text-[#8a9995]">AWA AI is thinking…</p>}
            {error && <p className="text-xs text-amber-700">{error}</p>}
          </div>

          <div className="sticky bottom-0 bg-[#fbfdfd] pb-3 pt-2 sm:pb-5">
            <form onSubmit={sendMessage} className="flex items-center gap-2 rounded-[26px] border border-[#dfe9e7] bg-white p-2 shadow-[0_4px_20px_rgba(20,60,55,.06)]">
              <input value={message} onChange={(event) => setMessage(event.target.value)} maxLength={1200} placeholder="Message AWA AI…" className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm outline-none placeholder:text-[#9aa8a4]" aria-label="Your message" />
              <button disabled={loading || !message.trim()} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#087f7b] text-lg text-white disabled:opacity-35" aria-label="Send message">↑</button>
            </form>
            <p className="mt-2 text-center text-[10px] text-[#9aa7a4]">AWA AI can make mistakes. Check product details before ordering.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
