"use client";
import { FormEvent, useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import OwnerShell from "../owner-shell";
type Category = { id: string; name: string; description: string | null; is_active: boolean; sort_order: number };
export default function CategoryManager() {
  const supabase = createSupabaseBrowserClient();
  const [rows,setRows]=useState<Category[]>([]);
  const [name,setName]=useState("");
  const [description,setDescription]=useState("");
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  async function load() {
    const {data,error}=await supabase.from("categories").select("id,name,description,is_active,sort_order").order("sort_order");
    if(error)setError(error.message); setRows(data??[]);
  }
  useEffect(()=>{void load();},[]);
  async function add(event:FormEvent<HTMLFormElement>) {
    event.preventDefault(); if(!name.trim())return;
    setBusy(true);setError("");
    const slug=name.trim().toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
    const {error}=await supabase.from("categories").insert({name:name.trim(),slug:slug+"-"+crypto.randomUUID().slice(0,6),description:description.trim()||null,sort_order:rows.length+1});
    if(error)setError(error.message);else{setName("");setDescription("");await load();}
    setBusy(false);
  }
  async function toggle(row:Category) {
    const {error}=await supabase.from("categories").update({is_active:!row.is_active}).eq("id",row.id);
    if(error)setError(error.message);else await load();
  }
  async function remove(id:string) {
    if(!window.confirm("Delete this category? Products will remain without a category."))return;
    const {error}=await supabase.from("categories").delete().eq("id",id);
    if(error)setError(error.message);else await load();
  }
  return <OwnerShell title="Categories" subtitle="Organise your products into clear, easy-to-browse groups."><main className="min-h-screen"><div className="mx-auto max-w-4xl">
    <a href="/owner" className="text-sm font-semibold text-[var(--accent)]">← Dashboard</a>
    <h1 className="mt-5 text-3xl font-semibold">Categories</h1>
    <form onSubmit={add} className="mt-7 grid gap-3 rounded-[22px] border border-[#e0eeeb] bg-white p-5 shadow-[0_6px_24px_rgba(20,70,65,.045)] sm:grid-cols-2">
      <label className="text-sm">Category name<input required value={name} onChange={e=>setName(e.target.value)} className="mt-2 w-full pray-input px-3 py-3"/></label>
      <label className="text-sm">Description (optional)<input value={description} onChange={e=>setDescription(e.target.value)} className="mt-2 w-full pray-input px-3 py-3"/></label>
      <button disabled={busy} className="pray-button px-5 py-3 text-sm">{busy?"Saving…":"Add category"}</button>
    </form>
    {error&&<p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
    <div className="mt-6 space-y-3">{rows.map(row=><article key={row.id} className="flex items-center justify-between rounded-[18px] border border-[#e0eeeb] bg-white p-4 shadow-[0_4px_16px_rgba(20,70,65,.035)]">
      <div><h2 className="font-semibold">{row.name}</h2><p className="text-xs text-[var(--muted)]">{row.description||"No description"} · {row.is_active?"Active":"Hidden"}</p></div>
      <div className="flex gap-2"><button onClick={()=>void toggle(row)} className="rounded-lg border border-[var(--line)] px-3 py-2 text-xs">{row.is_active?"Hide":"Show"}</button><button onClick={()=>void remove(row.id)} className="rounded-lg border border-red-200 px-3 py-2 text-xs text-red-600">Delete</button></div>
    </article>)}</div>
  </div></main></OwnerShell>;
}
