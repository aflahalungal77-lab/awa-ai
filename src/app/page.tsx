import Link from "next/link";
import ProductCatalog from "./product-catalog";
import CartNav from "./cart-nav";

export const metadata = {
  title: "Praymart | Everyday shopping, made easy",
  description: "Explore Praymart products and get help choosing with AWA AI.",
};

function Brand() {
  return (
    <Link href="/" aria-label="Praymart home" className="flex items-center gap-2.5">
      <span className="pray-brand-mark">pm</span>
      <span className="pray-brand-name">pray<br />mart</span>
    </Link>
  );
}

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <header className="pray-header sticky top-0 z-30">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-8">
          <Brand />
          <nav className="flex items-center gap-4 text-sm font-bold sm:gap-8">
            <Link href="/products" className="pray-nav-link">Products</Link>
            <CartNav />
            <Link href="/ask-ai" className="pray-button px-5 py-2.5 text-xs sm:px-6">Ask AI <span>↗</span></Link>
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 pb-14 sm:px-8">
        <section className="grid gap-3 pt-5 sm:gap-4 sm:pt-8 lg:grid-cols-[1.28fr_.72fr]">
          <div className="pray-hero flex min-h-[285px] flex-col items-start justify-center px-6 py-9 sm:min-h-[350px] sm:px-12">
            <div className="relative z-10">
              <p className="text-[10px] font-black uppercase tracking-[.22em] text-[#174c49]">A little easier. Every day.</p>
              <h1 className="mt-4 max-w-2xl text-[2.65rem] font-black leading-[.98] tracking-[-.065em] text-[#0c2221] sm:text-6xl">Your everyday<br />finds start here.</h1>
              <p className="mt-4 max-w-md text-sm leading-6 text-[#244c49] sm:text-base">Good things for everyday life, all in one simple place.</p>
              <Link href="/products" className="pray-button mt-7 px-6 py-3.5 text-sm">Explore products <span>→</span></Link>
            </div>
            <span className="absolute bottom-5 right-7 hidden text-[11px] font-black uppercase tracking-[.2em] text-[#155d58]/55 sm:block">Praymart · Shop simply</span>
          </div>

          <Link href="/ask-ai" className="pray-ai-tile group flex min-h-[220px] flex-col justify-between p-6 sm:min-h-[260px] sm:p-8">
            <div className="flex items-center justify-between">
              <span className="pray-section-kicker">A smarter way to shop</span>
              <span className="grid h-10 w-10 place-items-center rounded-full bg-[#d8f9f4] text-lg transition-transform group-hover:translate-x-1">↗</span>
            </div>
            <div>
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-[#6ce9e2] to-[#c2fff0] text-xl font-black text-[#103735]">✳</span>
              <h2 className="mt-4 text-2xl font-black tracking-[-.045em] sm:text-3xl">Not sure what to pick?</h2>
              <p className="mt-2 max-w-xs text-sm leading-6 text-[var(--muted)]">Ask AWA AI in Malayalam or English. Get suggestions from our real catalogue.</p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-[#087f7b]">Talk to AWA AI <span>→</span></span>
            </div>
          </Link>
        </section>

        <ProductCatalog featuredOnly />
        <footer className="mt-16 border-t border-[#dceeed] py-7 text-xs text-[var(--muted)]">
          <div className="flex flex-wrap items-center justify-between gap-3"><Brand /><span>Praymart · Everyday shopping, made easy</span></div>
        </footer>
      </div>
    </main>
  );
}
