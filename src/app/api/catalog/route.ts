import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    const [{ data: categories, error: categoryError }, { data: products, error: productError }, { data: settings }] =
      await Promise.all([
        supabase.from("categories").select("id,name,slug,description").eq("is_active", true).order("sort_order"),
        supabase.from("products").select("id,category_id,name,slug,description,price,unit,stock,image_path,tags,rating,rating_count")
          .eq("is_available", true).order("sort_order"),
        supabase.from("business_settings").select("business_name,whatsapp_number,min_order_amount").eq("id", 1).maybeSingle(),
      ]);

    if (categoryError) throw categoryError;
    if (productError) throw productError;

    return NextResponse.json({ categories: categories ?? [], products: products ?? [], settings: settings ?? null }, {
      headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" },
    });
  } catch (error) {
    console.error("Catalog API error:", error);
    return NextResponse.json({ error: "Unable to load the catalogue." }, { status: 503 });
  }
}
