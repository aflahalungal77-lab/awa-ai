import Link from "next/link";
import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import ProductDetailActions from "./product-detail-actions";
import ProductGallery from "./product-gallery";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createSupabaseServerClient();
  const { data: product, error } = await supabase.from("products")
    .select("id,name,slug,description,price,unit,stock,image_path,gallery_images,rating,rating_count,tags,is_available,category_id")
    .eq("slug", slug).eq("is_available", true).maybeSingle();
  if (error || !product) notFound();

  const { data: category } = product.category_id
    ? await supabase.from("categories").select("name").eq("id", product.category_id).maybeSingle()
    : { data: null };

  const photos = [product.image_path, ...(Array.isArray(product.gallery_images) ? product.gallery_images : [])]
    .filter((url): url is string => Boolean(url));

  return (
    <main className="min-h-screen bg-[#f7f9f7] text-[#17211b]">
      <header className="sticky top-0 z-30 border-b border-[#e7ece8] bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-3 sm:px-7 lg:px-10">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#a4f5df] to-[#55d9b7] text-[12px] font-black tracking-[-2px] text-[#10271d] shadow-sm">pm</span>
            <span className="text-[20px] font-black leading-[.82] tracking-[-.09em]">pray<br/>mart</span>
          </Link>
          <div className="hidden text-xs font-medium text-[#849087] sm:block">A better way to discover everyday essentials</div>
          <Link href="/products" className="rounded-full border border-[#e3eae5] px-4 py-2.5 text-xs font-bold text-[#334139] transition hover:border-[#a9c9b4] hover:bg-[#f5faf6]">← All products</Link>
        </div>
      </header>

      <div className="mx-auto max-w-[1440px] px-4 pb-16 pt-5 sm:px-7 sm:pt-7 lg:px-10">
        <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-[11px] font-medium text-[#849087]">
          <Link href="/" className="hover:text-[#16803d]">Home</Link><span>/</span>
          <Link href="/products" className="hover:text-[#16803d]">Products</Link><span>/</span>
          {category?.name && <><span>{category.name}</span><span>/</span></>}
          <span className="max-w-[220px] truncate font-semibold text-[#46534a]">{product.name}</span>
        </nav>

        <section className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.25fr)_minmax(360px,.85fr)] xl:gap-12">
          <div className="rounded-[24px] border border-[#e8ede9] bg-white p-3 shadow-[0_8px_32px_rgba(24,48,31,.035)] sm:p-6">
            <div className="mb-4 flex items-center justify-between px-1">
              <span className="text-[10px] font-extrabold uppercase tracking-[.17em] text-[#829087]">Product gallery</span>
              {photos.length > 0 && <span className="rounded-full bg-[#f1f6f2] px-3 py-1.5 text-[10px] font-bold text-[#68776c]">{photos.length} {photos.length === 1 ? "photo" : "photos"}</span>}
            </div>
            <ProductGallery name={product.name} images={photos} />
          </div>

          <div className="space-y-4">
            <div className="rounded-[24px] border border-[#e8ede9] bg-white p-5 shadow-[0_8px_32px_rgba(24,48,31,.035)] sm:p-7">
              {category?.name && <p className="mb-3 text-[10px] font-black uppercase tracking-[.18em] text-[#16803d]">{category.name}</p>}
              <h1 className="text-[27px] font-extrabold leading-[1.16] tracking-[-.045em] text-[#17211b] sm:text-[34px]">{product.name}</h1>
              {product.rating != null && (
                <div className="mt-3 flex items-center gap-2 text-xs">
                  <span className="font-bold text-[#c17b19]">★ {Number(product.rating).toFixed(1)} / 5</span>
                  <span className="text-[#9aa49c]">|</span>
                  <span className="text-[#6d7b71]">{product.rating_count ?? 0} ratings</span>
                </div>
              )}
              <div className="my-5 border-t border-[#edf1ed]" />
              <p className="text-[11px] font-semibold text-[#849087]">Price</p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-[34px] font-black tracking-[-.055em] text-[#17211b]">₹{Number(product.price).toLocaleString("en-IN")}</span>
                <span className="text-sm font-medium text-[#829087]">/ {product.unit}</span>
              </div>
              <div className="mt-5 flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${product.stock > 0 ? "bg-[#20a35a]" : "bg-[#d35b52]"}`} />
                <span className={`text-xs font-bold ${product.stock > 0 ? "text-[#16803d]" : "text-[#bd4c43]"}`}>{product.stock > 0 ? "In stock and ready to add" : "Currently out of stock"}</span>
              </div>
              {product.description && (
                <div className="mt-6 border-t border-[#edf1ed] pt-5">
                  <h2 className="text-sm font-extrabold text-[#26352b]">About this product</h2>
                  <p className="mt-2 whitespace-pre-line text-[13px] leading-7 text-[#68776c]">{product.description}</p>
                </div>
              )}
              {Array.isArray(product.tags) && product.tags.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2">{product.tags.map((tag: string) => <span key={tag} className="rounded-full border border-[#e6eee7] bg-[#f7faf7] px-3 py-1.5 text-[10px] font-semibold text-[#607064]">{tag}</span>)}</div>
              )}
            </div>

            <div className="rounded-[24px] border border-[#e8ede9] bg-white p-5 shadow-[0_8px_32px_rgba(24,48,31,.035)] sm:p-6">
              <p className="mb-4 text-[10px] font-extrabold uppercase tracking-[.16em] text-[#849087]">Your order</p>
              <p className="mb-4 text-sm text-[#66756a]">Add this product to your cart, or ask AWA AI if you need help choosing.</p>
              <ProductDetailActions product={{id:product.id,name:product.name,slug:product.slug,price:Number(product.price),unit:product.unit,stock:product.stock,image_path:product.image_path}} />
              <Link href={`/ask-ai?ask=${encodeURIComponent(`Tell me about ${product.name}. Is it available and what are its details?`)}`} className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#111713] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#29352d]">Ask AWA AI <span aria-hidden="true">↗</span></Link>
              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#edf1ed] pt-4">
                <div className="flex items-center gap-2 text-[10px] font-semibold text-[#68776c]"><span className="grid h-8 w-8 place-items-center rounded-full bg-[#f0f7f1] text-sm">✓</span>Easy ordering</div>
                <div className="flex items-center gap-2 text-[10px] font-semibold text-[#68776c]"><span className="grid h-8 w-8 place-items-center rounded-full bg-[#f0f7f1] text-sm">✦</span>AI product help</div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-7 rounded-[22px] border border-[#e8ede9] bg-white p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><p className="text-[10px] font-black uppercase tracking-[.17em] text-[#16803d]">Need a hand?</p><h2 className="mt-1 text-lg font-extrabold tracking-tight">Not sure if this is right for you?</h2><p className="mt-1 text-xs leading-6 text-[#78857c]">Ask AWA AI about product details, availability, or similar items.</p></div>
            <Link href={`/ask-ai?ask=${encodeURIComponent(`Help me understand ${product.name} and whether it suits my needs.`)}`} className="rounded-full border border-[#dce6de] px-5 py-3 text-xs font-bold text-[#25372a] transition hover:border-[#16803d] hover:bg-[#f4faf5]">Chat with AWA AI ↗</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
