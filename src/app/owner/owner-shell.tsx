"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const links = [
  { href: "/owner", label: "Overview", icon: "⌂" },
  { href: "/owner/products", label: "Products", icon: "▦" },
  { href: "/owner/categories", label: "Categories", icon: "◫" },
  { href: "/owner/knowledge", label: "AI knowledge", icon: "✳" },
  { href: "/owner/settings", label: "Store settings", icon: "⚙" },
];

export default function OwnerShell({ children, title, subtitle, email }: {
  children: ReactNode; title: string; subtitle: string; email?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    setSigningOut(true);
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.replace("/owner/login");
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-[#f1fbfa] text-[#142927]">
      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 flex-col border-r border-[#dceeed] bg-white px-5 py-6 lg:flex">
          <Link href="/" className="flex items-center gap-3 px-2">
            <span className="pray-brand-mark">pm</span>
            <span className="pray-brand-name">pray<br/>mart</span>
          </Link>
          <div className="mt-10 px-3">
            <p className="text-[9px] font-black uppercase tracking-[.2em] text-[#8aa09d]">Workspace</p>
            <p className="mt-2 text-sm font-extrabold">Store management</p>
          </div>
          <nav className="mt-5 space-y-1">
            {links.map((link) => {
              const active = pathname === link.href;
              return <Link key={link.href} href={link.href} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-bold transition ${active ? "bg-[#dffaf6] text-[#087f7b]" : "text-[#657976] hover:bg-[#f2faf9] hover:text-[#183c39]"}`}>
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-white text-base shadow-sm">{link.icon}</span>{link.label}
                {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#24c9c1]"/>}
              </Link>;
            })}
          </nav>
          <div className="mt-auto rounded-2xl bg-gradient-to-br from-[#64e8e1] to-[#c8fff1] p-4">
            <p className="text-[9px] font-black uppercase tracking-[.18em] text-[#185b56]">Praymart assistant</p>
            <p className="mt-2 text-sm font-black leading-5 text-[#102c29]">Your store, in good hands.</p>
            <Link href="/ask-ai" className="mt-3 inline-flex rounded-full bg-[#102c29] px-3 py-2 text-[10px] font-bold text-white">Preview AI ↗</Link>
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <header className="pray-header sticky top-0 z-30 flex items-center justify-between gap-3 px-4 py-3.5 sm:px-7 lg:px-9">
            <div className="flex items-center gap-3 lg:hidden">
              <span className="pray-brand-mark">pm</span>
              <span className="pray-brand-name">pray<br/>mart</span>
            </div>
            <div className="hidden lg:block">
              <p className="text-[9px] font-black uppercase tracking-[.2em] text-[#8aa09d]">Praymart workspace</p>
              <p className="mt-1 text-xs font-bold text-[#35514d]">Manage your store with ease</p>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-xs font-extrabold">{email || "Store owner"}</p>
                <p className="mt-0.5 text-[10px] text-[#819390]">Owner account</p>
              </div>
              <button onClick={() => void signOut()} disabled={signingOut} className="rounded-full border border-[#dceeed] bg-white px-3.5 py-2 text-[11px] font-bold text-[#35514d] transition hover:border-[#55d5cf] hover:bg-[#effdfb]">{signingOut ? "Signing out…" : "Sign out"}</button>
            </div>
          </header>

          <div className="border-b border-[#e3efed] bg-white/70 px-4 py-5 sm:px-7 lg:px-9">
            <div className="mx-auto max-w-6xl">
              <p className="text-[9px] font-black uppercase tracking-[.2em] text-[#168d87]">Store workspace</p>
              <h1 className="mt-1.5 text-2xl font-black tracking-[-.05em] sm:text-[28px]">{title}</h1>
              <p className="mt-1 text-xs leading-5 text-[#758985] sm:text-sm">{subtitle}</p>
            </div>
          </div>

          <div className="mx-auto max-w-6xl px-4 py-6 sm:px-7 sm:py-8 lg:px-9">{children}</div>
          <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[#dceeed] bg-white/95 px-1 py-2 backdrop-blur lg:hidden">
            {links.map((link) => <Link key={link.href} href={link.href} className={`flex flex-col items-center gap-1 rounded-lg py-1 text-[9px] font-bold ${pathname === link.href ? "text-[#087f7b]" : "text-[#819390]"}`}><span className="text-base">{link.icon}</span>{link.label}</Link>)}
          </nav>
          <div className="h-16 lg:hidden"/>
        </section>
      </div>
    </main>
  );
}
