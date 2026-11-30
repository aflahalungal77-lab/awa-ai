"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type Category = { id: string; name: string; slug: string };
type Product = {
  id: string; name: string; description: string | null; price: number;
  unit: string; stock: number; image_path: string | null; category_id: string | null; rating?: number | null; rating_count?: number | null;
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
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [cartReady, setCartReady] = useState(false);

  useEffect(() => {
    try { const saved = localStorage.getItem("praymart-cart-v1"); if (saved) { const parsed = JSON.parse(saved); if (parsed && typeof parsed === "object") setCart(parsed); } } catch {}
    setCartReady(true);
  }, []);

  useEffect(() => { if (cartReady) { try { localStorage.setItem("praymart-cart-v1", JSON.stringify(cart)); } catch {} } }, [cart, cartReady]);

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
    <main className="flex h-[100dvh] min-h-[560px] flex-col bg-[#f6f8f6] text-[#172927]">
      <header className="sticky top-0 z-20 border-b border-[#e6ece7] bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between px-4 py-3">
          <a href="/" className="flex items-center gap-2" aria-label="Praymart home">
            <span className="pray-brand-mark">pm</span><span className="pray-brand-name">pray<br />mart</span>
            <span className="ml-2 border-l border-[#e5ece7] pl-3"><span className="block text-sm font-extrabold tracking-tight text-[#26392e]">AWA AI</span><span className="block text-[10px] text-[#89968c]">Your shopping assistant</span></span>
          </a>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 rounded-full bg-[#f0f8f2] px-3 py-2 text-[10px] font-bold text-[#39724c] sm:flex"><span className="h-1.5 w-1.5 rounded-full bg-[#36a765]"/> {catalogLoading ? "Getting ready" : "Ready to help"}</span>
            <button onClick={() => setShowCart(!showCart)} aria-label="Open cart" className="relative grid h-11 w-11 place-items-center rounded-full border border-[#dce9e7] bg-white text-[#203b30] shadow-sm transition hover:bg-[#f3faf8]">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="M3 3h2l2.2 11.2a2 2 0 0 0 2 1.6h8.4a2 2 0 0 0 2-1.6L21 7H6"/><circle cx="9.5" cy="20" r="1.3"/><circle cx="18" cy="20" r="1.3"/></svg>
              {cartCount > 0 && <span className="absolute -right-1 -top-1 grid min-w-5 h-5 place-items-center rounded-full bg-[#16803d] px-1 text-[10px] font-bold text-white">{cartCount}</span>}
            </button>
          </div>
        </div>
      </header>

      {showCart && <><button aria-label="Close cart" onClick={() => setShowCart(false)} className="fixed inset-0 z-30 bg-[#10231a]/40 backdrop-blur-sm"/><div className="fixed right-3 top-[76px] z-40 flex max-h-[calc(100dvh-92px)] w-[min(94vw,430px)] flex-col overflow-hidden rounded-[28px] border border-[#e4ece7] bg-white shadow-[0_24px_80px_rgba(12,40,24,.22)] sm:right-6">
        <div className="flex items-center justify-between border-b border-[#eef2ef] px-5 py-4"><div><h2 className="text-lg font-extrabold tracking-tight text-[#20372c]">Your cart</h2><p className="mt-0.5 text-xs text-[#82918b]">{cartCount} items in your basket</p></div><button onClick={() => setShowCart(false)} aria-label="Close cart" className="grid h-9 w-9 place-items-center rounded-full bg-[#f3f6f3] text-lg text-[#66776e] hover:bg-[#e9efea]">×</button></div>
        {cartItems.length ? <>
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">{cartItems.map(({ product, quantity }) => <div key={product.id} className="flex gap-3 rounded-2xl border border-[#edf1ed] bg-[#fcfdfc] p-3">
            {product.image_path ? <button type="button" onClick={() => {setShowCart(false);setPreviewImage(product.image_path)}} className="h-[88px] w-[88px] shrink-0 overflow-hidden rounded-xl bg-[#f1f5f1]"><img src={product.image_path} alt={product.name} className="h-full w-full object-cover"/></button> : <div className="grid h-[88px] w-[88px] shrink-0 place-items-center rounded-xl bg-[#f1f5f1] text-xl">🛍</div>}
            <div className="min-w-0 flex-1"><h3 className="line-clamp-2 text-sm font-bold text-[#263b30]">{product.name}</h3><p className="mt-1 text-xs text-[#7b8982]">₹{Number(product.price).toFixed(2)} / {product.unit}</p><div className="mt-2 flex items-center justify-between gap-2"><div className="flex items-center gap-2 rounded-full border border-[#e3ebe5] bg-white p-1"><button onClick={() => changeQuantity(product,-1)} aria-label="Decrease quantity" className="grid h-7 w-7 place-items-center rounded-full bg-[#f0f5f0] text-base">−</button><b className="min-w-4 text-center text-xs">{quantity}</b><button onClick={() => changeQuantity(product,1)} disabled={quantity >= product.stock} aria-label="Increase quantity" className="grid h-7 w-7 place-items-center rounded-full bg-[#16803d] text-base text-white disabled:opacity-30">+</button></div><span className="text-sm font-bold text-[#263b30]">₹{(Number(product.price)*quantity).toFixed(2)}</span></div></div>
          </div>)}</div>
          <div className="border-t border-[#edf2ef] bg-white px-5 py-4"><div className="flex items-center justify-between text-sm text-[#6f8177]"><span>Subtotal</span><span>₹{cartTotal.toFixed(2)}</span></div><div className="mt-1 flex items-center justify-between text-base font-extrabold text-[#24392d]"><span>Total</span><span>₹{cartTotal.toFixed(2)}</span></div><button onClick={checkout} disabled={!whatsappNumber} className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-4 py-3.5 text-sm font-bold text-[#073b20] shadow-[0_8px_20px_rgba(37,211,102,.2)] transition hover:bg-[#20bd5a] disabled:opacity-40">🟢 Order via WhatsApp</button><p className="mt-2 text-center text-[10px] text-[#98a39d]">Order details will open in WhatsApp</p></div>
        </> : <div className="px-5 py-12 text-center"><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#f1f6f2] text-2xl">🛒</div><p className="mt-3 font-semibold text-[#33483b]">Your cart is empty</p><p className="mt-1 text-sm text-[#8b9991]">Add something delicious to get started.</p></div>}
      </div></>}
      <section className="mx-auto flex w-full max-w-5xl min-h-0 flex-1 flex-col px-3 sm:px-6">
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-7 overflow-y-auto px-1 py-5 sm:px-4 sm:py-8" aria-live="polite">
            {messages.length === 1 && <div className="mx-auto mb-8 mt-8 max-w-2xl rounded-[32px] border border-[#e4ebe5] bg-white px-5 py-8 text-center shadow-[0_15px_45px_rgba(24,48,31,.045)] sm:mt-12 sm:px-10 sm:py-11">
              <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-[20px] bg-gradient-to-br from-[#c3f4d2] to-[#72d99b] text-2xl font-black text-[#14502d] shadow-sm">✳</div><p className="text-[10px] font-black uppercase tracking-[.18em] text-[#25814b]">Praymart · AI shopping</p><h1 className="mt-3 text-[28px] font-black tracking-[-.045em] sm:text-[36px]">Shopping, made conversational.</h1>
              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#82918e]">Tell me what you need. I’ll help you find products, compare choices and build your cart.</p>
              {categories.length > 0 && <div className="mt-6 flex flex-wrap justify-center gap-2">{categories.slice(0,5).map(item=><button key={item.id} onClick={()=>setMessage(`Show me ${item.name}`)} className="rounded-full border border-[#e1eae8] bg-[#f8faf8] px-4 py-2.5 text-xs font-semibold text-[#536763] shadow-sm transition hover:border-[#9bcac3] hover:bg-white">{item.name}</button>)}</div>}
            </div>}
            {messages.map((item, index) => (
              <div key={index} className={item.role === "user" ? "ml-auto max-w-[88%] rounded-[26px] rounded-br-md bg-[#dff3e5] px-5 py-3.5 text-sm leading-6 text-[#18322e] shadow-sm sm:max-w-[78%]" : "max-w-[96%] rounded-[26px] border border-[#e7ece7] bg-white px-4 py-4 text-sm leading-7 text-[#263b37] shadow-[0_5px_22px_rgba(24,48,31,.035)] sm:max-w-[94%]"}>
                <p className="whitespace-pre-wrap">{item.content}</p>
                {item.role === "assistant" && item.productIds?.length ? (
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {item.productIds.map((id) => {
                      const product = productMap.get(id);
                      if (!product) return null;
                      const quantity = cart[product.id]?.quantity ?? 0;
                      return <article key={product.id} className="group overflow-hidden rounded-2xl border border-[#e2ebe5] bg-white shadow-[0_6px_24px_rgba(20,50,30,.06)] transition hover:shadow-lg">
                        <div className="flex gap-3 p-3 sm:p-4">
                          {product.image_path ? <button type="button" onClick={() => setPreviewImage(product.image_path)} className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl bg-[#f4f7f2] sm:h-32 sm:w-32"><img src={product.image_path} alt={product.name} loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105"/><span className="absolute bottom-1 right-1 rounded-full bg-black/55 px-2 py-1 text-[9px] text-white">View</span></button> : <div className="grid h-28 w-28 place-items-center rounded-xl bg-[#f1f8f6] text-2xl font-bold">P</div>}
                          <div className="min-w-0 flex-1 py-1"><h3 className="line-clamp-2 text-sm font-bold leading-5 text-[#20362c]">{product.name}</h3><p className="mt-2 text-base font-extrabold">₹{Number(product.price).toLocaleString("en-IN")} <span className="text-xs font-medium text-[#85938f]">/ {product.unit}</span></p>{product.rating != null && Number(product.rating) > 0 && <div className="mt-1 flex items-center gap-1 text-xs"><span className="text-amber-500">★</span><span className="font-bold text-[#43564b]">{Number(product.rating).toFixed(1)}</span>{product.rating_count != null && product.rating_count > 0 && <span className="text-[#85938f]">({product.rating_count})</span>}</div>}<span className={`mt-1 inline-flex text-xs ${product.stock > 0 ? "text-emerald-700" : "text-rose-600"}`}>{product.stock > 0 ? "● In stock" : "● Out of stock"}</span></div>
                        </div>
                        <div className="flex items-center justify-between border-t border-[#edf2f1] bg-[#fbfdfb] px-3 py-3"><span className="text-xs text-[#73857b]">{quantity > 0 ? `₹${(Number(product.price) * quantity).toFixed(2)} total` : "Quantity"}</span>{product.stock > 0 ? <div className="flex items-center gap-2 rounded-full border bg-white p-1 shadow-sm"><button onClick={() => changeQuantity(product,-1)} disabled={!quantity} className="grid h-8 w-8 place-items-center rounded-full bg-[#f0f5f0] text-lg disabled:opacity-30">−</button><span className="min-w-5 text-center text-sm font-bold">{quantity}</span><button onClick={() => changeQuantity(product,1)} disabled={quantity>=product.stock} className="grid h-8 w-8 place-items-center rounded-full bg-[#16803d] text-lg text-white disabled:opacity-30">+</button></div> : <span className="text-xs text-rose-600">Unavailable</span>}</div>
                      </article>;
                    })}
                  </div>
                ) : null}
              </div>
            ))}
            {loading && <p className="text-xs text-[#8a9995]">AWA AI is thinking…</p>}
            {error && <p className="text-xs text-amber-700">{error}</p>}
          </div>

          <div className="sticky bottom-0 bg-[#f6f8f6] pb-3 pt-3 sm:pb-5">
            <form onSubmit={sendMessage} className="flex items-center gap-2 rounded-[30px] border border-[#dfe9e7] bg-white p-2.5 shadow-[0_8px_30px_rgba(20,60,55,.08)]">
              <input value={message} onChange={(event) => setMessage(event.target.value)} maxLength={1200} placeholder="Message AWA AI…" className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm outline-none placeholder:text-[#9aa8a4]" aria-label="Your message" />
              <button disabled={loading || !message.trim()} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#16803d] text-lg text-white shadow-sm transition hover:bg-[#126b32] disabled:opacity-35" aria-label="Send message">↑</button>
            </form>
            <p className="mt-2 text-center text-[10px] text-[#9aa7a4]">Made for easier shopping · AWA AI may make mistakes</p>
          </div>
        </div>
      </section>

      {previewImage && <div role="dialog" aria-modal="true" aria-label="Product image preview" className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-3 sm:p-8" onClick={() => setPreviewImage(null)}><button type="button" aria-label="Close preview" onClick={() => setPreviewImage(null)} className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-xl text-white hover:bg-white/25">×</button><img src={previewImage} alt="Full-size product" className="max-h-[92vh] max-w-[96vw] object-contain" onClick={(e) => e.stopPropagation()}/></div>}
    </main>
  );
}
