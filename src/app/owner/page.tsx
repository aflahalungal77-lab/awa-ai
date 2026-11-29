import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import OwnerShell from "./owner-shell";

export const dynamic = "force-dynamic";

export default async function OwnerDashboardPage() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.app_metadata?.role !== "owner") redirect("/owner/login");

  const [{ count: productCount }, { count: categoryCount }, { count: documentCount }, { count: activeCount }] = await Promise.all([
    supabase.from("products").select("*", { count: "exact", head: true }),
    supabase.from("categories").select("*", { count: "exact", head: true }),
    supabase.from("knowledge_documents").select("*", { count: "exact", head: true }),
    supabase.from("products").select("*", { count: "exact", head: true }).eq("is_available", true),
  ]);

  const stats = [
    { label: "Total products", value: productCount ?? 0, note: "In your catalogue", icon: "▦" },
    { label: "Available now", value: activeCount ?? 0, note: "Visible to shoppers", icon: "✓" },
    { label: "Categories", value: categoryCount ?? 0, note: "Organise your range", icon: "◫" },
    { label: "AI documents", value: documentCount ?? 0, note: "Knowledge sources", icon: "✳" },
  ];
  const actions = [
    { href: "/owner/products", title: "Manage products", description: "Add items, update prices and keep stock accurate.", icon: "▦", tag: "CATALOGUE" },
    { href: "/owner/categories", title: "Organise categories", description: "Keep your product collection easy to browse.", icon: "◫", tag: "STRUCTURE" },
    { href: "/owner/knowledge", title: "Train store knowledge", description: "Add documents that help AWA AI answer customers.", icon: "✳", tag: "AI ASSISTANT" },
    { href: "/owner/settings", title: "Store settings", description: "Update business details and WhatsApp checkout.", icon: "⚙", tag: "PREFERENCES" },
  ];

  return <OwnerShell title="Store overview" subtitle="A clear view of your catalogue and AI shopping assistant." email={user.email}>
    <section className="overflow-hidden rounded-[26px] bg-gradient-to-r from-[#55ded8] via-[#83eee5] to-[#c8fff0] p-6 shadow-[0_14px_35px_rgba(42,177,168,.12)] sm:p-8">
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div><p className="text-[9px] font-black uppercase tracking-[.2em] text-[#185f59]">Good to see you</p><h2 className="mt-3 max-w-xl text-3xl font-black leading-[1.02] tracking-[-.06em] text-[#102b29] sm:text-4xl">Your store is taking shape.</h2><p className="mt-3 max-w-lg text-xs leading-6 text-[#245b55] sm:text-sm">Manage the details behind a smoother shopping experience for every customer.</p></div>
        <Link href="/" className="inline-flex w-fit items-center gap-2 rounded-full bg-[#102b29] px-5 py-3 text-xs font-extrabold text-white transition hover:bg-[#204541]">View storefront ↗</Link>
      </div>
    </section>

    <section className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
      {stats.map((item,index)=><article key={item.label} className="rounded-[20px] border border-[#e0eeeb] bg-white p-4 shadow-[0_5px_20px_rgba(20,70,65,.035)] sm:p-5">
        <div className="flex items-center justify-between"><span className="text-[10px] font-bold text-[#81938f]">{item.label}</span><span className="grid h-8 w-8 place-items-center rounded-xl bg-[#e6faf6] text-sm font-black text-[#168d87]">{item.icon}</span></div>
        <p className="mt-4 text-3xl font-black tracking-[-.06em] text-[#142927]">{item.value}</p><p className="mt-1 text-[10px] text-[#8b9b98]">{item.note}</p>
      </article>)}
    </section>

    <section className="mt-9">
      <div className="mb-4 flex items-end justify-between"><div><p className="text-[9px] font-black uppercase tracking-[.2em] text-[#168d87]">Your workspace</p><h2 className="mt-1.5 text-xl font-black tracking-[-.04em]">Manage your store</h2></div><span className="text-[10px] font-semibold text-[#8b9b98]">4 tools</span></div>
      <div className="grid gap-3 sm:grid-cols-2">
        {actions.map((item)=><Link key={item.href} href={item.href} className="group rounded-[21px] border border-[#e0eeeb] bg-white p-5 shadow-[0_5px_20px_rgba(20,70,65,.035)] transition hover:-translate-y-1 hover:border-[#9be5dc] hover:shadow-[0_15px_32px_rgba(20,100,92,.09)] sm:p-6">
          <div className="flex items-start justify-between"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-[#c9fff3] to-[#dff9f6] text-lg font-black text-[#087f7b]">{item.icon}</span><span className="text-[8px] font-black tracking-[.16em] text-[#9aaba7]">{item.tag}</span></div>
          <h3 className="mt-5 text-base font-black tracking-[-.025em]">{item.title}</h3><p className="mt-2 max-w-sm text-xs leading-5 text-[#7d8f8b]">{item.description}</p><span className="mt-5 inline-flex items-center gap-2 text-[11px] font-extrabold text-[#087f7b]">Open section <span className="transition-transform group-hover:translate-x-1">→</span></span>
        </Link>)}
      </div>
    </section>
  </OwnerShell>;
}
