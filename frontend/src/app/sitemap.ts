import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const slug = (process.env.DEFAULT_PHARMACY_SLUG ?? "").trim();
  const base = (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  if (!slug) return [{ url: base, lastModified: new Date(), changeFrequency: "weekly", priority: 1 }];
  return [
    { url: base, lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
    { url: `${base}/p/${encodeURIComponent(slug)}`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/p/${encodeURIComponent(slug)}/medicines`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 }
  ];
}
