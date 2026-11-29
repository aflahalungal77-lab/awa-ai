import { createHash } from "node:crypto";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function checkRateLimit(key: string, limit: number, windowSeconds: number) {
  const digest = createHash("sha256").update(key).digest("hex");
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.rpc("consume_api_rate_limit", {
    p_key_hash: digest,
    p_window_seconds: windowSeconds,
    p_max_requests: limit,
  });
  if (error) throw new Error("Rate limit service unavailable.");
  const row = Array.isArray(data) ? data[0] : data;
  return {
    allowed: Boolean(row?.allowed),
    remaining: Number(row?.remaining ?? 0),
    retryAfter: Number(row?.retry_after_seconds ?? windowSeconds),
  };
}
