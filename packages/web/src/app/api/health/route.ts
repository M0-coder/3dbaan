import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json(
    {
      status: "ok",
      service: "3dbaan",
      cloudMode: isSupabaseConfigured() ? "configured" : "local-only",
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
