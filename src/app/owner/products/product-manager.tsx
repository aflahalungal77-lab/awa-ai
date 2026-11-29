"use client";

import { FormEvent, useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import OwnerShell from "../owner-shell";

type Category = { id: string; name: string };
type Product = {
  id: string; name: string; price: number; stock: number; unit: string;
  is_available: boolean; category_id: string | null; rating: number | null;
  rating_count: number | null; image_path: string | null; gallery_images: string[];
};

const emptyForm = { name: "", price: "", stock: "0", unit: "piece", categoryId: "", rating: "", ratingCount: "" };

export default function ProductManager() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<Product | null>(null);
  const [mainImage, setMainImage] = useState<File | null>(null);
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const supabase = createSupabaseBrowserClient();

  async function load() {
    const [{ data: categoryRows, error: categoryError }, { data: productRows, error: productError }] = await Promise.all([
      supabase.from("categories").select("id,name").order("sort_order"),
      supabase.from("products").select("id,name,price,stock,unit,is_available,category_id,rating,rating_count,image_path,gallery_images").order("created_at", { ascending: false }),
    ]);
    if (categoryError || productError) setError(categoryError?.message ?? productError?.message ?? "Unable to load products.");
    setCategories(categoryRows ?? []);
    setProducts((productRows ?? []) as Product[]);
  }

  useEffect(() => { void load(); }, []);

  function resetForm() {
    setForm(emptyForm); setEditing(null); setMainImage(null); setGalleryFiles([]);
    const mainInput = document.getElementById("product-main-image") as HTMLInputElement | null;
    const galleryInput = document.getElementById("product-gallery-images") as HTMLInputElement | null;
    if (mainInput) mainInput.value = "";
    if (galleryInput) galleryInput.value = "";
  }

  function editProduct(product: Product) {
    setEditing(product);
    setForm({
      name: product.name, price: String(product.price), stock: String(product.stock),
      unit: product.unit, categoryId: product.category_id ?? "",
      rating: product.rating == null ? "" : String(product.rating),
      ratingCount: product.rating_count == null ? "" : String(product.rating_count),
    });
    setMainImage(null); setGalleryFiles([]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function uploadImage(file: File) {
    if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type) || file.size > 5 * 1024 * 1024) {
      throw new Error("Each image must be JPG, PNG, WebP or AVIF and up to 5 MB.");
    }
    const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `products/${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage.from("product-images").upload(path, file, { contentType: file.type });
    if (uploadError) throw uploadError;
    return supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;
  }

  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedPrice = Number(form.price);
    const parsedStock = Number(form.stock);
    const rating = form.rating.trim() === "" ? null : Number(form.rating);
    const ratingCount = form.ratingCount.trim() === "" ? null : Number(form.ratingCount);
    if (!form.name.trim() || !Number.isFinite(parsedPrice) || parsedPrice < 0 || !Number.isInteger(parsedStock) || parsedStock < 0) {
      setError("Enter a valid product name, price and stock quantity."); return;
    }
    if ((rating !== null && (!Number.isFinite(rating) || rating < 0 || rating > 5)) ||
        (ratingCount !== null && (!Number.isInteger(ratingCount) || ratingCount < 0)) ||
        ((rating === null) !== (ratingCount === null))) {
      setError("Rating must be 0–5 and rating count must be a whole number. Fill both or leave both empty."); return;
    }
    if (galleryFiles.length > 8) { setError("Add up to 8 extra photos at a time."); return; }
    setBusy(true); setError("");
    try {
      let imagePath = editing?.image_path ?? null;
      if (mainImage) imagePath = await uploadImage(mainImage);
      const uploadedGallery = await Promise.all(galleryFiles.map(uploadImage));
      const payload = {
        name: form.name.trim(), price: parsedPrice, stock: parsedStock, unit: form.unit.trim() || "piece",
        category_id: form.categoryId || null, rating, rating_count: ratingCount, image_path: imagePath,
        gallery_images: [...(editing?.gallery_images ?? []), ...uploadedGallery],
      };
      let saveError;
      if (editing) {
        ({ error: saveError } = await supabase.from("products").update(payload).eq("id", editing.id));
      } else {
        const slugBase = form.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        ({ error: saveError } = await supabase.from("products").insert({
          ...payload, slug: `${slugBase || "item"}-${crypto.randomUUID().slice(0, 8)}`,
        }));
      }
      if (saveError) throw saveError;
      resetForm(); await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save product.");
    } finally { setBusy(false); }
  }

  async function removeGalleryPhoto(product: Product, url: string) {
    if (!window.confirm("Remove this photo from the product gallery?")) return;
    const { error: updateError } = await supabase.from("products")
      .update({ gallery_images: (product.gallery_images ?? []).filter((item) => item !== url) }).eq("id", product.id);
    if (updateError) setError(updateError.message); else await load();
  }

  async function toggleAvailability(product: Product) {
    const { error: updateError } = await supabase.from("products").update({ is_available: !product.is_available }).eq("id", product.id);
    if (updateError) setError(updateError.message); else await load();
  }

  async function deleteProduct(id: string) {
    if (!window.confirm("Delete this product?")) return;
    const { error: deleteError } = await supabase.from("products").delete().eq("id", id);
    if (deleteError) setError(deleteError.message); else await load();
  }

  return (
    <OwnerShell title="Products" subtitle="Manage products, prices, stock, photos and optional ratings.">
      <main className="min-h-screen">
        <div className="mx-auto max-w-5xl">
          <a href="/owner" className="text-sm font-semibold text-[var(--accent)]">← Dashboard</a>
          <h1 className="mt-5 text-3xl font-semibold">{editing ? "Edit product" : "Add product"}</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">Photos and ratings are optional. Leave rating fields empty if you do not have verified rating data.</p>
          <form onSubmit={saveProduct} className="mt-7 grid gap-4 rounded-[22px] border border-[#e0eeeb] bg-white p-5 shadow-[0_6px_24px_rgba(20,70,65,.045)] sm:grid-cols-2">
            <label className="text-sm">Product name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="mt-2 w-full pray-input px-3 py-3" /></label>
            <label className="text-sm">Category<select value={form.categoryId} onChange={e=>setForm({...form,categoryId:e.target.value})} className="mt-2 w-full pray-input px-3 py-3"><option value="">No category</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
            <label className="text-sm">Price (₹)<input required type="number" min="0" step="0.01" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} className="mt-2 w-full pray-input px-3 py-3" /></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-sm">Stock<input required type="number" min="0" step="1" value={form.stock} onChange={e=>setForm({...form,stock:e.target.value})} className="mt-2 w-full pray-input px-3 py-3" /></label>
              <label className="text-sm">Unit<input value={form.unit} onChange={e=>setForm({...form,unit:e.target.value})} className="mt-2 w-full pray-input px-3 py-3" /></label>
            </div>
            <label className="text-sm">Main product photo (optional)<input id="product-main-image" type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={e=>setMainImage(e.target.files?.[0] ?? null)} className="mt-2 block w-full text-xs" /><span className="mt-1 block text-[11px] text-[var(--muted)]">JPG, PNG, WebP or AVIF · max 5 MB</span></label>
            <label className="text-sm">More photos (optional)<input id="product-gallery-images" type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" onChange={e=>setGalleryFiles(Array.from(e.target.files ?? []))} className="mt-2 block w-full text-xs" /><span className="mt-1 block text-[11px] text-[var(--muted)]">Up to 8 extra photos per save · max 5 MB each</span></label>
            <div className="rounded-xl bg-[#f2faf8] p-4 sm:col-span-2">
              <p className="text-sm font-bold">Optional rating details</p>
              <p className="mt-1 text-[11px] text-[var(--muted)]">Enter an existing average rating and its review count. Do not add estimated or made-up ratings.</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className="text-sm">Average rating (0–5)<input type="number" min="0" max="5" step="0.1" placeholder="e.g. 4.6" value={form.rating} onChange={e=>setForm({...form,rating:e.target.value})} className="mt-2 w-full pray-input bg-white px-3 py-3" /></label>
                <label className="text-sm">Number of ratings<input type="number" min="0" step="1" placeholder="e.g. 28" value={form.ratingCount} onChange={e=>setForm({...form,ratingCount:e.target.value})} className="mt-2 w-full pray-input bg-white px-3 py-3" /></label>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 sm:col-span-2">
              <button disabled={busy} className="pray-button px-5 py-3 text-sm disabled:opacity-50">{busy ? "Saving…" : editing ? "Save changes" : "Add product"}</button>
              {editing && <button type="button" onClick={resetForm} className="rounded-xl border border-[var(--line)] px-5 py-3 text-sm">Cancel</button>}
            </div>
          </form>
          {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
          <div className="mt-7 space-y-3">
            {products.map(product=><article key={product.id} className="rounded-[18px] border border-[#e0eeeb] bg-white p-4 shadow-[0_4px_16px_rgba(20,70,65,.035)]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  {product.image_path && <img src={product.image_path} alt="" className="h-14 w-14 rounded-xl object-cover" />}
                  <div><h2 className="font-semibold">{product.name}</h2><p className="mt-1 text-xs text-[var(--muted)]">₹{Number(product.price).toFixed(2)} · {product.stock} {product.unit} · {(product.gallery_images ?? []).length} extra photos{product.rating != null ? ` · ★ ${Number(product.rating).toFixed(1)} (${product.rating_count ?? 0})` : ""}</p></div>
                </div>
                <div className="flex flex-wrap gap-2"><button onClick={()=>editProduct(product)} className="rounded-lg border border-[var(--line)] px-3 py-2 text-xs">Edit</button><button onClick={()=>void toggleAvailability(product)} className="rounded-lg border border-[var(--line)] px-3 py-2 text-xs">{product.is_available ? "Mark unavailable" : "Make available"}</button><button onClick={()=>void deleteProduct(product.id)} className="rounded-lg border border-red-200 px-3 py-2 text-xs text-red-600">Delete</button></div>
              </div>
              {(product.gallery_images ?? []).length > 0 && <div className="mt-3 flex flex-wrap gap-2">{product.gallery_images.map((url)=><div key={url} className="relative"><img src={url} alt="" className="h-16 w-16 rounded-lg object-cover" /><button type="button" onClick={()=>void removeGalleryPhoto(product,url)} className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-red-600 text-xs text-white" aria-label="Remove photo">×</button></div>)}</div>}
            </article>)}
            {!products.length && <p className="rounded-2xl border border-dashed border-[var(--line)] p-6 text-sm text-[var(--muted)]">No products yet. Add the first one above.</p>}
          </div>
        </div>
      </main>
    </OwnerShell>
  );
}
