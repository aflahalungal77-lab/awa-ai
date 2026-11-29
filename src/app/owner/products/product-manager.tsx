"use client";

import { FormEvent, useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import OwnerShell from "../owner-shell";

type Category = { id: string; name: string };
type Product = { id: string; name: string; price: number; stock: number; unit: string; is_available: boolean; category_id: string | null };

export default function ProductManager() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("0");
  const [unit, setUnit] = useState("piece");
  const [categoryId, setCategoryId] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const supabase = createSupabaseBrowserClient();

  async function load() {
    const [{ data: categoryRows, error: categoryError }, { data: productRows, error: productError }] = await Promise.all([
      supabase.from("categories").select("id,name").order("sort_order"),
      supabase.from("products").select("id,name,price,stock,unit,is_available,category_id").order("created_at", { ascending: false }),
    ]);
    if (categoryError || productError) setError(categoryError?.message ?? productError?.message ?? "Unable to load products.");
    setCategories(categoryRows ?? []);
    setProducts(productRows ?? []);
  }

  useEffect(() => { void load(); }, []);

  async function addProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedPrice = Number(price);
    const parsedStock = Number(stock);
    if (!name.trim() || !Number.isFinite(parsedPrice) || parsedPrice < 0 || !Number.isInteger(parsedStock) || parsedStock < 0) {
      setError("Enter a valid product name, price and stock quantity.");
      return;
    }
    setBusy(true);
    setError("");
    const slugBase = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    let imagePath: string | null = null;
    if (imageFile) {
      if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(imageFile.type) || imageFile.size > 5 * 1024 * 1024) {
        setError("Choose a JPG, PNG, WebP or AVIF image up to 5 MB."); setBusy(false); return;
      }
      const extension = imageFile.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `products/${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await supabase.storage.from("product-images").upload(path, imageFile, { contentType: imageFile.type });
      if (uploadError) { setError(uploadError.message); setBusy(false); return; }
      imagePath = supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;
    }
    const { error: insertError } = await supabase.from("products").insert({
      name: name.trim(), slug: `${slugBase || "item"}-${crypto.randomUUID().slice(0, 8)}`,
      price: parsedPrice, stock: parsedStock, unit, category_id: categoryId || null, image_path: imagePath,
    });
    if (insertError) setError(insertError.message);
    else { setName(""); setPrice(""); setStock("0"); setImageFile(null); await load(); }
    setBusy(false);
  }

  async function toggleAvailability(product: Product) {
    const { error: updateError } = await supabase.from("products").update({ is_available: !product.is_available }).eq("id", product.id);
    if (updateError) setError(updateError.message);
    else await load();
  }

  async function editProduct(product: Product) {
    const nextName = window.prompt("Product name", product.name);
    if (nextName === null) return;
    const nextPriceText = window.prompt("Price (INR)", String(product.price));
    if (nextPriceText === null) return;
    const nextStockText = window.prompt("Stock quantity", String(product.stock));
    if (nextStockText === null) return;
    const nextPrice = Number(nextPriceText);
    const nextStock = Number(nextStockText);
    if (!nextName.trim() || !Number.isFinite(nextPrice) || nextPrice < 0 || !Number.isInteger(nextStock) || nextStock < 0) {
      setError("Enter a valid name, price and whole-number stock quantity."); return;
    }
    const { error: updateError } = await supabase.from("products").update({ name: nextName.trim(), price: nextPrice, stock: nextStock }).eq("id", product.id);
    if (updateError) setError(updateError.message); else await load();
  }

  async function deleteProduct(id: string) {
    if (!window.confirm("Delete this product?")) return;
    const { error: deleteError } = await supabase.from("products").delete().eq("id", id);
    if (deleteError) setError(deleteError.message);
    else await load();
  }

  return (
    <OwnerShell title="Products" subtitle="Add products, keep prices accurate and manage stock availability.">
    <main className="min-h-screen">
      <div className="mx-auto max-w-5xl">
        <a href="/owner" className="text-sm font-semibold text-[var(--accent)]">← Dashboard</a>
        <h1 className="mt-5 text-3xl font-semibold">Products</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">Add products and keep stock availability up to date.</p>
        <form onSubmit={addProduct} className="mt-7 grid gap-4 rounded-[22px] border border-[#e0eeeb] bg-white p-5 shadow-[0_6px_24px_rgba(20,70,65,.045)] sm:grid-cols-2">
          <label className="text-sm">Product name<input required value={name} onChange={e=>setName(e.target.value)} className="mt-2 w-full pray-input px-3 py-3" /></label>
          <label className="text-sm">Category<select value={categoryId} onChange={e=>setCategoryId(e.target.value)} className="mt-2 w-full pray-input px-3 py-3"><option value="">No category</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          <label className="text-sm">Price (₹)<input required type="number" min="0" step="0.01" value={price} onChange={e=>setPrice(e.target.value)} className="mt-2 w-full pray-input px-3 py-3" /></label>
          <label className="text-sm">Product image (optional)<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={e=>setImageFile(e.target.files?.[0] ?? null)} className="mt-2 block w-full text-xs" /></label>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-sm">Stock<input required type="number" min="0" step="1" value={stock} onChange={e=>setStock(e.target.value)} className="mt-2 w-full pray-input px-3 py-3" /></label>
            <label className="text-sm">Unit<input value={unit} onChange={e=>setUnit(e.target.value)} className="mt-2 w-full pray-input px-3 py-3" /></label>
          </div>
          <button disabled={busy} className="self-end pray-button px-5 py-3 text-sm disabled:opacity-50">{busy ? "Saving…" : "Add product"}</button>
        </form>
        {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
        <div className="mt-7 space-y-3">
          {products.map(product=><article key={product.id} className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-[#e0eeeb] bg-white p-4 shadow-[0_4px_16px_rgba(20,70,65,.035)]">
            <div className="flex items-center gap-3"><div><h2 className="font-semibold">{product.name}</h2><p className="mt-1 text-xs text-[var(--muted)]">₹{Number(product.price).toFixed(2)} · {product.stock} {product.unit}</p></div></div>
            <div className="flex gap-2"><button onClick={()=>void editProduct(product)} className="rounded-lg border border-[var(--line)] px-3 py-2 text-xs">Edit</button><button onClick={()=>void toggleAvailability(product)} className="rounded-lg border border-[var(--line)] px-3 py-2 text-xs">{product.is_available ? "Mark unavailable" : "Make available"}</button><button onClick={()=>void deleteProduct(product.id)} className="rounded-lg border border-red-200 px-3 py-2 text-xs text-red-600">Delete</button></div>
          </article>)}
          {!products.length && <p className="rounded-2xl border border-dashed border-[var(--line)] p-6 text-sm text-[var(--muted)]">No products yet. Add the first one above.</p>}
        </div>
      </div>
    </main>
    </OwnerShell>
  );
}
