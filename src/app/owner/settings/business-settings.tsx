"use client";
import { FormEvent,useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
type Settings={business_name:string;description:string|null;whatsapp_number:string|null;support_email:string|null;currency_code:string;delivery_enabled:boolean;min_order_amount:number};
export default function BusinessSettings({initial}:{initial:Settings|null}) {
 const supabase=createSupabaseBrowserClient();
 const [form,setForm]=useState<Settings>(initial??{business_name:"AWA AI Store",description:"",whatsapp_number:"",support_email:"",currency_code:"INR",delivery_enabled:true,min_order_amount:0});
 const [busy,setBusy]=useState(false);const [notice,setNotice]=useState("");
 function change<K extends keyof Settings>(key:K,value:Settings[K]){setForm(old=>({...old,[key]:value}));}
 async function save(e:FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setNotice("");
 const {error}=await supabase.from("business_settings").update({...form,description:form.description||null,whatsapp_number:form.whatsapp_number||null,support_email:form.support_email||null}).eq("id",1);
 setNotice(error?error.message:"Business settings saved.");setBusy(false);}
 return <main className="min-h-screen px-5 py-8 sm:px-8"><div className="mx-auto max-w-3xl">
 <a href="/owner" className="text-sm font-semibold text-[var(--accent)]">← Dashboard</a><h1 className="mt-5 text-3xl font-semibold">Business settings</h1>
 <form onSubmit={save} className="mt-7 space-y-4 rounded-2xl border border-[var(--line)] bg-white p-5">
 <label className="block text-sm">Business name<input required value={form.business_name} onChange={e=>change("business_name",e.target.value)} className="mt-2 w-full rounded-xl border border-[var(--line)] px-3 py-2.5"/></label>
 <label className="block text-sm">Description<textarea value={form.description??""} onChange={e=>change("description",e.target.value)} rows={3} className="mt-2 w-full rounded-xl border border-[var(--line)] px-3 py-2.5"/></label>
 <label className="block text-sm">WhatsApp number (international format)<input value={form.whatsapp_number??""} onChange={e=>change("whatsapp_number",e.target.value)} placeholder="e.g. 919876543210" className="mt-2 w-full rounded-xl border border-[var(--line)] px-3 py-2.5"/></label>
 <label className="block text-sm">Support email<input type="email" value={form.support_email??""} onChange={e=>change("support_email",e.target.value)} className="mt-2 w-full rounded-xl border border-[var(--line)] px-3 py-2.5"/></label>
 <label className="block text-sm">Currency code<input maxLength={3} required value={form.currency_code} onChange={e=>change("currency_code",e.target.value.toUpperCase())} className="mt-2 w-full rounded-xl border border-[var(--line)] px-3 py-2.5"/></label>
 <label className="block text-sm">Minimum order amount<input type="number" min="0" step="0.01" value={form.min_order_amount} onChange={e=>change("min_order_amount",Number(e.target.value))} className="mt-2 w-full rounded-xl border border-[var(--line)] px-3 py-2.5"/></label>
 <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={form.delivery_enabled} onChange={e=>change("delivery_enabled",e.target.checked)}/> Delivery enabled</label>
 <button disabled={busy} className="rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white">{busy?"Saving…":"Save settings"}</button>
 {notice&&<p role="status" className="text-sm text-[var(--muted)]">{notice}</p>}
 </form></div></main>;
}
