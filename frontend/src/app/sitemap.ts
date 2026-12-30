import type { MetadataRoute } from "next";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const slug = (process.env.DEFAULT_PHARMACY_SLUG ?? "").trim();
  const base = (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  if (!slug) return [];
  const api = process.env.API_BASE_URL;
  if (api) {
    try {
      const response = await fetch(`${api}/api/v1/public/${encodeURIComponent(slug)}/pharmacy`, { cache: "no-store" });
      if (!response.ok) return [];
      const payload = await response.json();
      if (payload?.data?.isDemo) return [];
    } catch { return []; }
  }
  return [
    { url: `${base}/p/${encodeURIComponent(slug)}`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/p/${encodeURIComponent(slug)}/medicines`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 }
  ];
}
