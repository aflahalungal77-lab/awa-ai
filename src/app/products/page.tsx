import Link from "next/link";
import ProductCatalog from "../product-catalog";
import CartNav from "../cart-nav";

export const metadata = { title: "Products | Praymart" };

export default function ProductsPage() {
  return (
    <main className="min-h-screen">
      <header className="pray-header sticky top-0 z-30">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5" aria-label="Praymart home">
            <span className="pray-brand-mark">pm</span>
            <span className="pray-brand-name">pray<br />mart</span>
          </Link>
          <div className="flex items-center gap-3"><CartNav /><Link href="/ask-ai" className="pray-button px-5 py-2.5 text-xs">Ask AI ↗</Link></div>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-8 sm:py-10">
        <div className="pray-hero px-5 py-7 sm:px-9 sm:py-9">
          <p className="relative z-10 text-[10px] font-black uppercase tracking-[.2em] text-[#174c49]">The Praymart collection</p>
          <h1 className="relative z-10 mt-2 text-3xl font-black tracking-[-.055em] text-[#0c2221] sm:text-4xl">Find your everyday favourites.</h1>
        </div>
        <ProductCatalog />
      </div>
    </main>
  );
}
