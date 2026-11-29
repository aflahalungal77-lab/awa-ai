import Link from "next/link";
import ProductCatalog from "./product-catalog";

export const metadata = {
  title: "Praymart | Shop with AWA AI",
  description: "Explore Praymart products and get help choosing with AWA AI.",
};

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-[var(--line)] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-8">
          <Link href="/" className="text-xl font-bold tracking-tight">Praymart<span className="text-[var(--accent)]">.</span></Link>
          <nav className="flex items-center gap-4 text-sm font-medium">
            <Link href="/products" className="text-[var(--muted)] hover:text-[var(--foreground)]">Products</Link>
            <Link href="/ask-ai" className="rounded-full bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-white sm:text-sm">Ask AI</Link>
          </nav>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-8">
        <section className="grid gap-6 py-7 sm:py-10 lg:grid-cols-[1.3fr_.7fr]">
          <div className="flex min-h-56 flex-col justify-center rounded-3xl bg-[var(--accent)] p-7 text-white sm:min-h-72 sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-white/75">Welcome to Praymart</p>
            <h1 className="mt-4 max-w-xl text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">Find your favourites. Shop with ease.</h1>
            <p className="mt-3 max-w-lg text-sm leading-6 text-white/80">Browse our products and discover something you’ll love.</p>
            <Link href="/products" className="mt-6 w-fit rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[var(--accent)]">Explore products</Link>
          </div>
          <Link href="/ask-ai" className="group flex min-h-56 flex-col justify-between rounded-3xl border border-[var(--line)] bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:min-h-72 sm:p-8">
            <div className="flex items-start justify-between">
              <span className="rounded-xl bg-[var(--accent-soft)] p-3 text-2xl">✦</span>
              <span className="text-xl text-[var(--accent)] transition group-hover:translate-x-1">↗</span>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[.18em] text-[var(--accent)]">Need a hand?</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight">Ask AI</h2>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">Get product suggestions, compare options and ask about price or availability.</p>
              <span className="mt-5 inline-flex rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white">Chat with AWA AI →</span>
            </div>
          </Link>
        </section>
        <ProductCatalog featuredOnly />
        <footer className="mt-14 border-t border-[var(--line)] py-6 text-xs text-[var(--muted)]">Praymart · Shopping made simple with AWA AI</footer>
      </div>
    </main>
  );
}
