import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    const [{ data: categories, error: categoryError }, { data: products, error: productError }] =
      await Promise.all([
        supabase.from("categories").select("id,name,slug,description").eq("is_active", true).order("sort_order"),
        supabase.from("products").select("id,category_id,name,slug,description,price,unit,stock,image_path,tags")
          .eq("is_available", true).gt("stock", 0).order("sort_order"),
      ]);

    if (categoryError) throw categoryError;
    if (productError) throw productError;

    return NextResponse.json({ categories: categories ?? [], products: products ?? [] }, {
      headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" },
    });
  } catch (error) {
    console.error("Catalog API error:", error);
    return NextResponse.json({ error: "Unable to load the catalogue." }, { status: 503 });
  }
}
