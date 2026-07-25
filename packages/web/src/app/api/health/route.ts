import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export function GET() {
  const supabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim(),
  );

  return NextResponse.json(
    {
      status: "ok",
      service: "3dbaan",
      cloudMode: supabaseConfigured ? "configured" : "local-only",
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
