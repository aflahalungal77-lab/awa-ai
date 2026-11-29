import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function OwnerDashboardPage() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.app_metadata?.role !== "owner") redirect("/owner/login");

  const [{ count: productCount }, { count: categoryCount }, { count: documentCount }] = await Promise.all([
    supabase.from("products").select("*", { count: "exact", head: true }),
    supabase.from("categories").select("*", { count: "exact", head: true }),
    supabase.from("knowledge_documents").select("*", { count: "exact", head: true }),
  ]);

  return (
    <main className="min-h-screen px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between border-b border-[var(--line)] pb-5">
          <a href="/" className="text-xl font-bold">awa<span className="text-[var(--accent)]">.</span>ai</a>
          <span className="text-xs font-medium text-[var(--muted)]">Store owner</span>
        </header>
        <section className="py-10">
          <p className="text-xs font-semibold uppercase tracking-[.18em] text-[var(--muted)]">Your store</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">Store overview</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">Signed in as {user.email}</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              { label: "Products", value: productCount ?? 0 },
              { label: "Categories", value: categoryCount ?? 0 },
              { label: "Knowledge documents", value: documentCount ?? 0 },
            ].map((item) => <article key={item.label} className="rounded-2xl border border-[var(--line)] bg-white p-5"><p className="text-sm text-[var(--muted)]">{item.label}</p><p className="mt-3 text-3xl font-semibold">{item.value}</p></article>)}
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <a href="/owner/products" className="rounded-2xl border border-[var(--line)] bg-white p-6 hover:border-[var(--accent)]"><h2 className="font-semibold">Product management</h2><p className="mt-2 text-sm text-[var(--muted)]">Manage this store's catalogue, prices, stock and availability.</p></a>
            <a href="/owner/knowledge" className="rounded-2xl border border-[var(--line)] bg-white p-6 hover:border-[var(--accent)]"><h2 className="font-semibold">Store knowledge</h2><p className="mt-2 text-sm text-[var(--muted)]">Manage documents used by this store's AI assistant.</p></a>
            <a href="/owner/categories" className="rounded-2xl border border-[var(--line)] bg-white p-6 hover:border-[var(--accent)]"><h2 className="font-semibold">Category management</h2><p className="mt-2 text-sm text-[var(--muted)]">Organise this store's products into active and hidden categories.</p></a>
            <a href="/owner/settings" className="rounded-2xl border border-[var(--line)] bg-white p-6 hover:border-[var(--accent)]"><h2 className="font-semibold">Store settings</h2><p className="mt-2 text-sm text-[var(--muted)]">Set store details, WhatsApp checkout and delivery options.</p></a>
          </div>
        </section>
      </div>
    </main>
  );
}
