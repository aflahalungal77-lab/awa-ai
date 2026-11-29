"use client";

import { ChangeEvent, useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import OwnerShell from "../owner-shell";

type DocumentRow = { id: string; title: string; original_filename: string; file_size_bytes: number; status: string; created_at: string };

export default function KnowledgeManager() {
  const [documents, setDocuments] = useState<DocumentRow[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const supabase = createSupabaseBrowserClient();

  async function load() {
    const { data, error: listError } = await supabase.from("knowledge_documents")
      .select("id,title,original_filename,file_size_bytes,status,created_at").order("created_at", { ascending: false });
    if (listError) setError(listError.message);
    setDocuments(data ?? []);
  }
  useEffect(() => { void load(); }, []);

  async function upload() {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { setError("Maximum document size is 10 MB."); return; }
    const allowed = ["application/pdf", "text/plain", "text/markdown"];
    if (!allowed.includes(file.type) && !file.name.toLowerCase().endsWith(".md")) {
      setError("Upload a PDF, TXT or Markdown document.");
      return;
    }
    setBusy(true);
    setError("");
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setError("Please sign in again."); setBusy(false); return; }
    const path = `${user.id}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const { error: storageError } = await supabase.storage.from("knowledge-documents").upload(path, file, { upsert: false, contentType: file.type || (file.name.toLowerCase().endsWith(".md") ? "text/markdown" : "text/plain") });
    if (storageError) { setError(storageError.message); setBusy(false); return; }
    const { error: insertError } = await supabase.from("knowledge_documents").insert({
      title: title.trim() || file.name, original_filename: file.name, storage_path: path,
      mime_type: file.type || (file.name.toLowerCase().endsWith(".md") ? "text/markdown" : "text/plain"), file_size_bytes: file.size, uploaded_by: user.id, status: "pending",
    });
    if (insertError) {
      await supabase.storage.from("knowledge-documents").remove([path]);
      setError(insertError.message);
    } else {
      setFile(null); setTitle("");
      const input = document.getElementById("knowledge-file") as HTMLInputElement | null;
      if (input) input.value = "";
      await load();
      const { data: inserted } = await supabase.from("knowledge_documents").select("id").eq("storage_path", path).single();
      if (inserted?.id) {
        const processResponse = await fetch("/api/owner/documents/process", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ documentId: inserted.id }),
        });
        const processResult = await processResponse.json();
        if (!processResponse.ok) setError(processResult.error ?? "Document processing failed.");
        await load();
      }
    }
    setBusy(false);
  }

  async function remove(item: DocumentRow) {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    const { data: row } = await supabase.from("knowledge_documents").select("storage_path").eq("id", item.id).single();
    if (row?.storage_path) await supabase.storage.from("knowledge-documents").remove([row.storage_path]);
    const { error: deleteError } = await supabase.from("knowledge_documents").delete().eq("id", item.id);
    if (deleteError) setError(deleteError.message);
    else await load();
  }

  return (
    <OwnerShell title="AI knowledge" subtitle="Manage the documents AWA AI uses to answer customer questions.">
    <main className="min-h-screen">
      <div className="mx-auto max-w-5xl">
        <a href="/owner" className="text-sm font-semibold text-[var(--accent)]">← Dashboard</a>
        <h1 className="mt-5 text-3xl font-semibold">Business knowledge</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">Upload PDF, TXT or Markdown files. AWA AI extracts the text, creates embeddings and retrieves relevant sections when customers ask questions.</p>
        <section className="mt-7 rounded-[22px] border border-[#e0eeeb] bg-white p-5 shadow-[0_6px_24px_rgba(20,70,65,.045)]">
          <label className="block text-sm font-medium">Document title (optional)<input value={title} onChange={e=>setTitle(e.target.value)} className="mt-2 w-full pray-input px-3 py-3" /></label>
          <label className="mt-4 block text-sm font-medium">Choose PDF, TXT or Markdown (max 10 MB)<input id="knowledge-file" type="file" accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown" onChange={(e: ChangeEvent<HTMLInputElement>)=>setFile(e.target.files?.[0] ?? null)} className="mt-2 block w-full text-sm" /></label>
          <button onClick={()=>void upload()} disabled={!file || busy} className="mt-5 pray-button px-5 py-3 text-sm disabled:opacity-50">{busy ? "Uploading…" : "Upload document"}</button>
        </section>
        {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
        <section className="mt-7 space-y-3">
          {documents.map(item=><article key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-[#e0eeeb] bg-white p-4 shadow-[0_4px_16px_rgba(20,70,65,.035)]">
            <div><h2 className="font-semibold">{item.title}</h2><p className="mt-1 text-xs text-[var(--muted)]">{item.original_filename} · {(item.file_size_bytes/1024).toFixed(0)} KB · {item.status}</p></div>
            <button onClick={()=>void remove(item)} className="rounded-lg border border-red-200 px-3 py-2 text-xs text-red-600">Delete</button>
          </article>)}
          {!documents.length && <p className="rounded-2xl border border-dashed border-[var(--line)] p-6 text-sm text-[var(--muted)]">No documents uploaded.</p>}
        </section>
      </div>
    </main>
    </OwnerShell>
  );
}
