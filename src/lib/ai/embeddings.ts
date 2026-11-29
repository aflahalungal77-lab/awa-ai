const ENDPOINT = "https://openrouter.ai/api/v1/embeddings";

export async function createEmbeddings(inputs: string[]): Promise<number[][]> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  const model = process.env.OPENROUTER_EMBEDDING_MODEL;
  if (!apiKey || !model) throw new Error("AI embedding settings are not configured.");

  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model, input: inputs }),
    signal: AbortSignal.timeout(45000),
  });
  if (!response.ok) throw new Error(`Embedding provider returned ${response.status}.`);
  const result = await response.json();
  const rows = [...(result.data ?? [])] as Array<{ index: number; embedding: number[] }>;
  rows.sort((a, b) => a.index - b.index);
  if (rows.length !== inputs.length || rows.some((row) => !Array.isArray(row.embedding) || row.embedding.length !== 1536)) {
    throw new Error("Embedding model must return 1,536-dimensional vectors.");
  }
  return rows.map((row) => row.embedding as number[]);
}

export function splitIntoChunks(text: string, maxChars = 1800, overlap = 220): string[] {
  const normalized = text.replace(/\r/g, "").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  if (!normalized) return [];
  const chunks: string[] = [];
  let start = 0;
  while (start < normalized.length) {
    let end = Math.min(start + maxChars, normalized.length);
    if (end < normalized.length) {
      const boundary = normalized.lastIndexOf("\n", end);
      const sentence = normalized.lastIndexOf(". ", end);
      const candidate = Math.max(boundary, sentence);
      if (candidate > start + Math.floor(maxChars * 0.55)) end = candidate + 1;
    }
    const chunk = normalized.slice(start, end).trim();
    if (chunk) chunks.push(chunk);
    if (end >= normalized.length) break;
    start = Math.max(end - overlap, start + 1);
  }
  return chunks;
}
