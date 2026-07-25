export interface SupabasePublicConfig {
  url: string;
  publishableKey: string;
}

const VERCEL_SUPABASE_URL = "https://kectdnyvbjbiaqgsthxg.supabase.co";
const VERCEL_SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_NlaKFHyx1kxfaJ45cDaeGQ_HoAiejfM";

function normalizeUrl(value: string): string | null {
  try {
    const url = new URL(value);
    const isLocal = url.hostname === "localhost" || url.hostname === "127.0.0.1";
    if (url.protocol !== "https:" && !isLocal) return null;
    return url.toString().replace(/\/$/, "");
  } catch {
    return null;
  }
}

function isVercelDeployment(): boolean {
  if (typeof window !== "undefined") {
    return window.location.hostname.endsWith(".vercel.app");
  }

  return process.env.VERCEL === "1";
}

export function getSupabasePublicConfig(): SupabasePublicConfig | null {
  const useVercelFallback = isVercelDeployment();
  const rawUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    (useVercelFallback ? VERCEL_SUPABASE_URL : "");
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    (useVercelFallback ? VERCEL_SUPABASE_PUBLISHABLE_KEY : "");

  if (!rawUrl || !publishableKey) return null;

  const url = normalizeUrl(rawUrl);
  if (!url) return null;

  return { url, publishableKey };
}

export function isSupabaseConfigured(): boolean {
  return getSupabasePublicConfig() !== null;
}
