import Link from "next/link";
import ProductCatalog from "./product-catalog";

export const metadata = {
  title: "Praymart | Everyday shopping, made easy",
  description: "Explore Praymart products and get help choosing with AWA AI.",
};

function Brand() {
  return (
    <Link href="/" aria-label="Praymart home" className="flex items-center gap-2">
      <span className="grid h-10 w-10 place-items-center bg-[var(--accent)] text-xl font-black leading-none tracking-[-.12em] text-black">p<span className="-ml-1">m</span></span>
      <span className="text-[22px] font-black leading-[.82] tracking-[-.09em]">pray<br />mart</span>
    </Link>
  );
}

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-black/10 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-8">
          <Brand />
          <nav className="flex items-center gap-3 text-sm font-semibold sm:gap-7">
            <Link href="/products" className="hover:underline underline-offset-4">Products</Link>
            <Link href="/ask-ai" className="bg-black px-4 py-2.5 text-xs font-bold text-white transition hover:bg-neutral-800 sm:px-5">Ask AI <span className="ml-1">↗</span></Link>
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-8">
        <section className="grid gap-0 py-5 sm:py-8 lg:grid-cols-[1.35fr_.65fr]">
          <div className="flex min-h-[270px] flex-col items-start justify-center bg-[var(--accent)] px-6 py-9 sm:min-h-[340px] sm:px-12">
            <p className="text-[11px] font-black uppercase tracking-[.22em]">Welcome to Praymart</p>
            <h1 className="mt-4 max-w-2xl text-4xl font-black leading-[1.02] tracking-[-.055em] sm:text-6xl">Good finds.<br />Great everyday prices.</h1>
            <p className="mt-4 max-w-md text-sm leading-6 text-black/70 sm:text-base">Your everyday shopping, made simple. Explore the collection and find what you need.</p>
            <Link href="/products" className="mt-7 inline-flex items-center gap-3 bg-black px-5 py-3.5 text-sm font-bold text-white transition hover:bg-neutral-800">Shop products <span>→</span></Link>
          </div>
          <Link href="/ask-ai" className="group flex min-h-[210px] flex-col justify-between bg-[#e8ffff] p-6 transition-colors hover:bg-[#d9ffff] sm:min-h-[260px] sm:p-8 lg:min-h-full">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-[.18em]">Shopping assistant</span>
              <span className="text-2xl transition-transform group-hover:translate-x-1">↗</span>
            </div>
            <div>
              <span className="text-3xl font-black">✳</span>
              <h2 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">Need a suggestion?</h2>
              <p className="mt-2 max-w-xs text-sm leading-6 text-[var(--muted)]">Ask AWA AI about products, prices and availability in your language.</p>
              <span className="mt-5 inline-flex border-b-2 border-black pb-1 text-sm font-bold">Chat with AI <span className="ml-2">→</span></span>
            </div>
          </Link>
        </section>

        <ProductCatalog featuredOnly />
        <footer className="mt-16 border-t border-black/10 py-6 text-xs text-[var(--muted)]">
          <div className="flex flex-wrap items-center justify-between gap-3"><Brand /><span>Praymart · Everyday shopping, made easy</span></div>
        </footer>
      </div>
    </main>
  );
}
