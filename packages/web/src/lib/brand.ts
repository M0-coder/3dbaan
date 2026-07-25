export const PRODUCT_NAME = "3dbaan";
export const PRODUCT_DEMO_TEXT = "3DBAAN";
export const DEFAULT_EXPORT_BASENAME = "3dbaan";
export const REPOSITORY_SLUG = "morimilpabfelon-cell/3dbaan";

function normalizeSiteUrl(value: string | undefined): string | null {
  const candidate = value?.trim();
  if (!candidate) return null;

  try {
    const url = new URL(candidate.includes("://") ? candidate : `https://${candidate}`);
    const isLocal = url.hostname === "localhost" || url.hostname === "127.0.0.1";
    if (url.protocol !== "https:" && !isLocal) return null;
    return url.toString().replace(/\/$/, "");
  } catch {
    return null;
  }
}

const configuredSiteUrl = normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);
const vercelProductionUrl = normalizeSiteUrl(
  process.env.VERCEL_PROJECT_PRODUCTION_URL,
);

export const SITE_URL =
  configuredSiteUrl || vercelProductionUrl || "http://localhost:3000";

export const PRODUCT_DESCRIPTION =
  "Turn SVGs, text, and pixel art into interactive 3D scenes, images, video, and 3D models.";
