import Link from "next/link";

const capabilities = [
  { number: "01", title: "Product discovery", description: "Help customers find the right products from your live catalogue." },
  { number: "02", title: "Business-aware answers", description: "Answer questions using your product, price, stock and business information." },
  { number: "03", title: "Simple checkout", description: "Build a cart with clear quantities and totals before WhatsApp checkout." },
];

export default function HomePage() {
  return (
    <main className="min-h-screen px-5 py-8 sm:px-8">
      <div className="mx-auto flex max-w-6xl items-center justify-between">
        <Link href="/" className="text-xl font-bold tracking-tight">awa<span className="text-emerald-700">.</span>ai</Link>
        <span className="rounded-full border border-[var(--line)] bg-white px-3 py-1.5 text-xs font-medium text-[var(--muted)]">Business assistant</span>
      </div>

      <section className="mx-auto grid max-w-6xl gap-12 pb-20 pt-20 md:grid-cols-[1.15fr_.85fr] md:items-center md:pt-28">
        <div>
          <p className="mb-5 inline-flex rounded-full bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-semibold tracking-wide text-[var(--accent)]">YOUR BUSINESS, READY TO HELP</p>
          <h1 className="max-w-2xl text-5xl font-semibold leading-[1.08] tracking-tight sm:text-6xl">A smarter way to help customers <span className="text-[var(--accent)]">choose.</span></h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-[var(--muted)]">AWA AI brings your products, business knowledge and customer conversations together in one simple shopping assistant.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="/storefront" className="rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white">Open customer storefront</a><a href="/owner/login" className="rounded-xl border border-[var(--line)] bg-white px-5 py-3 text-sm font-semibold">Owner login</a>
          </div>
        </div>

        <div className="rounded-3xl border border-[var(--line)] bg-white p-5 shadow-sm sm:p-7">
          <div className="flex items-center justify-between border-b border-[var(--line)] pb-4">
            <div><p className="text-sm font-semibold">AWA assistant</p><p className="mt-1 text-xs text-[var(--muted)]">A preview of what we are building</p></div>
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
          </div>
          <div className="space-y-4 py-6">
            <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-[var(--background)] p-4 text-sm leading-6">Hi! What are you looking for today?</div>
            <div className="ml-auto max-w-[75%] rounded-2xl rounded-tr-sm bg-[var(--accent)] p-4 text-sm leading-6 text-white">Show me your products</div>
            <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-[var(--background)] p-4 text-sm leading-6">I can help you explore categories, compare products and check availability.</div>
          </div>
          <div className="rounded-xl border border-[var(--line)] px-4 py-3 text-sm text-[var(--muted)]">Your message… <span className="float-right font-semibold text-[var(--accent)]">➤</span></div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl border-t border-[var(--line)] py-12">
        <p className="text-xs font-semibold tracking-[.18em] text-[var(--muted)]">THE FOUNDATION</p>
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {capabilities.map((item) => (
            <article key={item.number} className="rounded-2xl border border-[var(--line)] bg-white p-6">
              <p className="text-xs font-semibold text-[var(--accent)]">{item.number}</p>
              <h2 className="mt-5 text-lg font-semibold">{item.title}</h2>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{item.description}</p>
            </article>
          ))}
        </div>
      </section>
      <footer className="mx-auto max-w-6xl border-t border-[var(--line)] py-6 text-xs text-[var(--muted)]">AWA AI · Built with care.</footer>
    </main>
  );
}
