import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createEmbeddings, splitIntoChunks } from "@/lib/ai/embeddings";
import { checkRateLimit } from "@/lib/security/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  let documentIdForFailure = "";
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.app_metadata?.role !== "owner") {
    return NextResponse.json({ error: "Owner access required." }, { status: 401 });
  }

  try {
    const limit = await checkRateLimit(`document-process:${user.id}`, 5, 600);
    if (!limit.allowed) {
      return NextResponse.json({ error: "Too many document processing requests." }, {
        status: 429, headers: { "Retry-After": String(limit.retryAfter) },
      });
    }

    const body = await request.json();
    const documentId = typeof body?.documentId === "string" ? body.documentId : "";
    documentIdForFailure = documentId;
    if (!documentId || documentId.length > 64) {
      return NextResponse.json({ error: "A valid document ID is required." }, { status: 400 });
    }

    const admin = createSupabaseAdminClient();
    const { data: document, error: documentError } = await admin.from("knowledge_documents")
      .select("id,title,storage_path,mime_type,file_size_bytes,uploaded_by")
      .eq("id", documentId).maybeSingle();
    if (documentError || !document || document.uploaded_by !== user.id) {
      return NextResponse.json({ error: "Document not found." }, { status: 404 });
    }
    if (document.file_size_bytes > 10 * 1024 * 1024) {
      return NextResponse.json({ error: "Document exceeds the 10 MB limit." }, { status: 413 });
    }

    await admin.from("knowledge_documents").update({ status: "processing", error_message: null }).eq("id", documentId);
    await admin.from("document_chunks").delete().eq("document_id", documentId);

    const { data: file, error: downloadError } = await admin.storage.from("knowledge-documents").download(document.storage_path);
    if (downloadError || !file) throw new Error("Could not download the uploaded document.");
    const buffer = Buffer.from(await file.arrayBuffer());
    let extractedText = "";
    if (document.mime_type === "application/pdf" || document.storage_path.toLowerCase().endsWith(".pdf")) {
      // Load the parser implementation directly to avoid pdf-parse v1's debug entrypoint.
      const pdfParse = require("pdf-parse/lib/pdf-parse.js") as typeof import("pdf-parse");
      const parsed = await pdfParse(buffer);
      extractedText = parsed.text;
    } else {
      extractedText = buffer.toString("utf8");
    }

    const chunks = splitIntoChunks(extractedText);
    if (!chunks.length) throw new Error("No readable text was found in this document.");
    if (chunks.length > 500) throw new Error("Document is too large after text extraction. Please split it into smaller files.");

    for (let offset = 0; offset < chunks.length; offset += 16) {
      const batch = chunks.slice(offset, offset + 16);
      const vectors = await createEmbeddings(batch);
      const rows = batch.map((content, index) => ({
        document_id: documentId,
        chunk_index: offset + index,
        content,
        embedding: vectors[index],
        token_count: Math.ceil(content.length / 4),
      }));
      const { error: insertError } = await admin.from("document_chunks").insert(rows);
      if (insertError) throw new Error("Could not save document embeddings.");
    }

    const { error: readyError } = await admin.from("knowledge_documents")
      .update({ status: "ready", error_message: null }).eq("id", documentId);
    if (readyError) throw new Error("Could not mark the document as ready.");

    return NextResponse.json({ success: true, chunks: chunks.length });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Document processing failed.";
    console.error("Document processing error:", message);
    try {
      if (documentIdForFailure) {
        const admin = createSupabaseAdminClient();
        await admin.from("knowledge_documents").update({ status: "failed", error_message: message.slice(0, 500) }).eq("id", documentIdForFailure);
      }
    } catch { /* Keep the original processing error. */ }
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
