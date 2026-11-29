import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";


type Product = {
  name: string;
  description: string | null;
  price: number;
  unit: string;
  stock: number;
  category_id: string | null;
};

export async function POST(request: NextRequest) {
  try {
    const raw = await request.json();
    const message = typeof raw?.message === "string" ? raw.message.trim() : "";
    const history = Array.isArray(raw?.history) ? raw.history : [];
    if (!message || message.length > 1200 || history.length > 12 || history.some((item: any) =>
      !item || !["user", "assistant"].includes(item.role) || typeof item.content !== "string" || item.content.length > 2000
    )) {
      return NextResponse.json({ error: "Please send a valid message (maximum 1,200 characters)." }, { status: 400 });
    }
    const apiKey = process.env.OPENROUTER_API_KEY;
    const model = process.env.OPENROUTER_MODEL;
    if (!apiKey || !model) {
      return NextResponse.json({ error: "AI service is not configured yet." }, { status: 503 });
    }

    const supabase = await createSupabaseServerClient();
    const [{ data: products, error: productsError }, { data: categories, error: categoriesError }, { data: settings }] =
      await Promise.all([
        supabase.from("products").select("name,description,price,unit,stock,category_id")
          .eq("is_available", true).gt("stock", 0).limit(80),
        supabase.from("categories").select("id,name").eq("is_active", true),
        supabase.from("business_settings").select("business_name,description,currency_code,whatsapp_number,delivery_enabled,min_order_amount").eq("id", 1).maybeSingle(),
      ]);

    if (productsError) throw productsError;
    if (categoriesError) throw categoriesError;

    const categoryMap = new Map((categories ?? []).map((item) => [item.id, item.name]));
    const catalogue = ((products ?? []) as Product[]).map((item) => ({
      ...item,
      category: item.category_id ? categoryMap.get(item.category_id) ?? "Other" : "Other",
    }));

    const systemPrompt = `You are AWA AI, a helpful shopping assistant for ${settings?.business_name ?? "this business"}.
Answer in the language used by the customer (English or Malayalam/Manglish).
Use only the business data and catalogue supplied below for prices, stock and product facts.
Never invent products, prices, discounts, stock, delivery promises or business policies.
If an item is missing or out of stock, say so clearly and offer available alternatives.
Be concise, friendly and helpful. When asked what products are available, group products by category.
Business information: ${JSON.stringify(settings ?? {})}
Catalogue: ${JSON.stringify(catalogue)}`;

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL ?? "https://awa-ai.vercel.app",
        "X-Title": "AWA AI",
      },
      body: JSON.stringify({
        model,
        temperature: 0.3,
        max_tokens: 700,
        messages: [
          { role: "system", content: systemPrompt },
          ...history,
          { role: "user", content: message },
        ],
      }),
      signal: AbortSignal.timeout(25000),
    });

    if (!response.ok) {
      console.error("OpenRouter error status:", response.status);
      return NextResponse.json({ error: "The assistant is temporarily unavailable." }, { status: 502 });
    }

    const result = await response.json();
    const answer = result.choices?.[0]?.message?.content;
    if (typeof answer !== "string" || !answer.trim()) {
      return NextResponse.json({ error: "The assistant returned an empty response." }, { status: 502 });
    }

    return NextResponse.json({ answer: answer.trim() }, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json({ error: "Unable to process your message right now." }, { status: 500 });
  }
}
