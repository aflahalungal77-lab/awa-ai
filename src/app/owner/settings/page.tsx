import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import BusinessSettings from "./business-settings";
export const dynamic = "force-dynamic";
export default async function SettingsPage() {
  const supabase = await createSupabaseServerClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user||user.app_metadata?.role!=="owner")redirect("/owner/login");
  const {data}=await supabase.from("business_settings").select("business_name,description,whatsapp_number,support_email,currency_code,delivery_enabled,min_order_amount").eq("id",1).maybeSingle();
  return <BusinessSettings initial={data}/>;
}
