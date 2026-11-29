import Link from "next/link";
import ProductCatalog from "../product-catalog";

export const metadata = { title: "Products | Praymart" };

export default function ProductsPage() {
  return (
    <main className="min-h-screen">
      <header className="border-b border-black/10 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-8">
          <Link href="/" className="flex items-center gap-2" aria-label="Praymart home">
            <span className="grid h-9 w-9 place-items-center bg-[var(--accent)] text-lg font-black tracking-[-.1em]">pm</span>
            <span className="text-xl font-black leading-[.82] tracking-[-.09em]">pray<br />mart</span>
          </Link>
          <Link href="/ask-ai" className="bg-black px-4 py-2.5 text-xs font-bold text-white">Ask AI ↗</Link>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-8 sm:py-10">
        <div className="mb-5 bg-[var(--accent)] px-5 py-6 sm:px-8">
          <p className="text-[10px] font-black uppercase tracking-[.2em]">Praymart collection</p>
          <h1 className="mt-2 text-3xl font-black tracking-[-.05em] sm:text-4xl">Find your favourites.</h1>
        </div>
        <ProductCatalog />
      </div>
    </main>
  );
}
