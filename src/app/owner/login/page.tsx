"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function OwnerLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true); setError("");
    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError) throw authError;
      if (data.user?.app_metadata?.role !== "owner") {
        await supabase.auth.signOut();
        throw new Error("This account is not authorised as an owner.");
      }
      router.replace("/owner"); router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally { setLoading(false); }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#effcfb] px-4 py-10 sm:px-6">
      <div className="pointer-events-none absolute -left-28 -top-32 h-96 w-96 rounded-full bg-[#8af4eb]/50 blur-3xl"/>
      <div className="pointer-events-none absolute -bottom-40 -right-24 h-[30rem] w-[30rem] rounded-full bg-[#baf8e8]/70 blur-3xl"/>
      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-[30px] border border-white/80 bg-white shadow-[0_28px_90px_rgba(19,92,85,.13)] md:min-h-[610px] md:grid-cols-[1.02fr_.98fr]">
        <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#4cddd8] via-[#80eee5] to-[#c7fff0] p-10 md:flex lg:p-12">
          <div className="absolute -right-24 -top-20 h-80 w-80 rounded-full border border-white/50 shadow-[0_0_0_30px_rgba(255,255,255,.10),0_0_0_65px_rgba(255,255,255,.08)]"/>
          <Link href="/" className="relative z-10 flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#102b29] text-sm font-black tracking-[-2px] text-white">pm</span>
            <span className="text-2xl font-black leading-[.78] tracking-[-.09em] text-[#102b29]">pray<br/>mart</span>
          </Link>
          <div className="relative z-10 pb-8">
            <p className="text-[10px] font-black uppercase tracking-[.22em] text-[#195e59]">Owner workspace</p>
            <h1 className="mt-5 max-w-md text-5xl font-black leading-[.98] tracking-[-.07em] text-[#102b29]">A smoother way to run your store.</h1>
            <p className="mt-5 max-w-sm text-sm leading-7 text-[#245a55]">Keep your products, categories and AI knowledge organised in one calm workspace.</p>
          </div>
          <p className="relative z-10 text-[10px] font-bold tracking-wide text-[#286c65]">PRAYMART · STORE MANAGEMENT</p>
        </section>

        <section className="flex items-center justify-center px-6 py-10 sm:px-10 lg:px-14">
          <form onSubmit={signIn} className="w-full max-w-sm">
            <Link href="/" className="mb-10 inline-flex items-center gap-2 md:hidden">
              <span className="pray-brand-mark">pm</span><span className="pray-brand-name">pray<br/>mart</span>
            </Link>
            <div className="mb-8">
              <span className="inline-flex rounded-full bg-[#e2faf6] px-3 py-1.5 text-[9px] font-black uppercase tracking-[.18em] text-[#087f7b]">Secure owner access</span>
              <h2 className="mt-5 text-3xl font-black tracking-[-.06em] text-[#142927]">Welcome back.</h2>
              <p className="mt-2 text-sm leading-6 text-[#7a8e8a]">Sign in to continue to your Praymart workspace.</p>
            </div>
            <label className="block text-xs font-extrabold text-[#334c48]">Email address
              <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="pray-input mt-2.5 px-4 py-3.5 text-sm"/>
            </label>
            <label className="mt-5 block text-xs font-extrabold text-[#334c48]">Password
              <div className="relative mt-2.5">
                <input type={showPassword ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" className="pray-input px-4 py-3.5 pr-16 text-sm"/>
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-3 text-[10px] font-extrabold text-[#168d87]">{showPassword ? "HIDE" : "SHOW"}</button>
              </div>
            </label>
            {error && <p role="alert" className="mt-4 rounded-xl border border-red-100 bg-red-50 px-3 py-2.5 text-xs leading-5 text-red-700">{error}</p>}
            <button disabled={loading} className="pray-button mt-7 w-full px-5 py-4 text-sm disabled:opacity-60">{loading ? "Signing in…" : "Sign in to dashboard"} <span>→</span></button>
            <p className="mt-6 text-center text-[10px] leading-5 text-[#9aaba8]">Authorised store owners only. Your account access is protected.</p>
          </form>
        </section>
      </div>
    </main>
  );
}
