import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import KnowledgeManager from "./knowledge-manager";

export const dynamic = "force-dynamic";

export default async function OwnerKnowledgePage() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.app_metadata?.role !== "owner") redirect("/owner/login");
  return <KnowledgeManager />;
}
