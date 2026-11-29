import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    status: "ok",
    service: "awa-ai",
    timestamp: new Date().toISOString(),
  });
}
