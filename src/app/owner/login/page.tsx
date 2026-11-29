"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function OwnerLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError) throw authError;
      if (data.user?.app_metadata?.role !== "owner") {
        await supabase.auth.signOut();
        throw new Error("This account is not authorised as an owner.");
      }
      router.replace("/owner");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-10">
      <form onSubmit={signIn} className="w-full max-w-md rounded-3xl border border-[var(--line)] bg-white p-7 shadow-sm">
        <a href="/" className="text-lg font-bold">awa<span className="text-[var(--accent)]">.</span>ai</a>
        <p className="mt-8 text-xs font-semibold uppercase tracking-[.18em] text-[var(--muted)]">Owner access</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Welcome back.</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">Sign in to manage your products and business knowledge.</p>
        <label className="mt-7 block text-sm font-medium">Email</label>
        <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3 text-sm outline-none focus:border-[var(--accent)]" />
        <label className="mt-4 block text-sm font-medium">Password</label>
        <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3 text-sm outline-none focus:border-[var(--accent)]" />
        {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
        <button disabled={loading} className="mt-6 w-full rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white disabled:opacity-60">{loading ? "Signing in…" : "Sign in"}</button>
      </form>
    </main>
  );
}
