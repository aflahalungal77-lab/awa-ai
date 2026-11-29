import Link from "next/link";
import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import ProductDetailActions from "./product-detail-actions";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createSupabaseServerClient();
  const { data: product, error } = await supabase.from("products")
    .select("id,name,slug,description,price,unit,stock,image_path,tags,is_available,category_id")
    .eq("slug", slug).eq("is_available", true).maybeSingle();
  if (error || !product) notFound();

  const { data: category } = product.category_id
    ? await supabase.from("categories").select("name").eq("id", product.category_id).maybeSingle()
    : { data: null };

  return (
    <main className="min-h-screen bg-[#f4fbfa] text-[#142927]">
      <header className="pray-header sticky top-0 z-20">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5"><span className="pray-brand-mark">pm</span><span className="pray-brand-name">pray<br/>mart</span></Link>
          <Link href="/products" className="rounded-full border border-[#dceeed] bg-white px-4 py-2.5 text-xs font-bold">← All products</Link>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
        <p className="text-[10px] font-bold text-[#7b918d]"><Link href="/" className="hover:text-[#087f7b]">Home</Link> / <Link href="/products" className="hover:text-[#087f7b]">Products</Link> / {product.name}</p>
        <section className="mt-5 grid gap-7 rounded-[26px] border border-[#e1eeec] bg-white p-4 shadow-[0_12px_35px_rgba(20,70,65,.05)] sm:gap-10 sm:p-7 md:grid-cols-[1fr_1fr]">
          <div>
            <div className="overflow-hidden rounded-[20px] bg-[#eff9f7]">
              {product.image_path ? <img src={product.image_path} alt={product.name} className="aspect-square w-full object-cover" /> : <div className="grid aspect-square place-items-center text-7xl font-black text-[#8ddbd4]">P</div>}
            </div>
            <p className="mt-2 text-center text-[10px] text-[#91a29f]">Product image</p>
          </div>
          <div className="flex flex-col py-1 sm:py-3">
            {category?.name && <p className="text-[10px] font-black uppercase tracking-[.18em] text-[#168d87]">{category.name}</p>}
            <h1 className="mt-2 text-3xl font-black leading-tight tracking-[-.055em] sm:text-4xl">{product.name}</h1>
            <p className="mt-4 text-3xl font-black tracking-[-.05em]">₹{Number(product.price).toLocaleString("en-IN")} <span className="text-sm font-medium text-[#82938f]">/ {product.unit}</span></p>
            <div className="mt-4 inline-flex w-fit items-center gap-2 rounded-full bg-[#e8faf5] px-3 py-2 text-[11px] font-bold text-[#18856f]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#36b991]"/>{product.stock > 0 ? "In stock" : "Out of stock"}
            </div>
            {product.description && <div className="mt-7 border-t border-[#edf3f2] pt-5"><h2 className="text-sm font-extrabold">About this product</h2><p className="mt-2 whitespace-pre-line text-sm leading-7 text-[#6f8580]">{product.description}</p></div>}
            {Array.isArray(product.tags) && product.tags.length > 0 && <div className="mt-5 flex flex-wrap gap-2">{product.tags.map((tag: string)=><span key={tag} className="rounded-full bg-[#f0f8f6] px-3 py-1.5 text-[10px] font-semibold text-[#55716c]">{tag}</span>)}</div>}
            <ProductDetailActions product={{id:product.id,name:product.name,slug:product.slug,price:Number(product.price),unit:product.unit,stock:product.stock,image_path:product.image_path}} />
            <Link href={`/ask-ai?ask=${encodeURIComponent(`Tell me about ${product.name}. Is it available and what are its details?`)}`} className="mt-3 inline-flex w-fit items-center gap-2 text-xs font-bold text-[#087f7b]">Ask AWA AI about this product ↗</Link>
          </div>
        </section>
        <section className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-[20px] border border-[#e1eeec] bg-white p-5"><h2 className="text-sm font-extrabold">Photos</h2><p className="mt-2 text-xs leading-5 text-[#81938f]">Only the main product photo is currently available. More gallery photos can be added when the store supports multiple product images.</p></div>
          <div className="rounded-[20px] border border-[#e1eeec] bg-white p-5"><h2 className="text-sm font-extrabold">Customer ratings</h2><p className="mt-2 text-xs leading-5 text-[#81938f]">No verified customer ratings are available yet.</p></div>
        </section>
      </div>
    </main>
  );
}
