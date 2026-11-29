import Link from "next/link";
import ProductCatalog from "../product-catalog";

export const metadata = { title: "Products | Praymart" };

export default function ProductsPage() {
  return (
    <main className="min-h-screen">
      <header className="border-b border-[var(--line)] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-8">
          <Link href="/" className="text-xl font-bold">Praymart<span className="text-[var(--accent)]">.</span></Link>
          <Link href="/storefront" className="rounded-full bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white">Ask AI</Link>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-12">
        <ProductCatalog />
      </div>
    </main>
  );
}
