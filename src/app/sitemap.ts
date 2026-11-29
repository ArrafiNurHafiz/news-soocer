import type { MetadataRoute } from "next";
import { getPublishedArticles, getLeagues } from "@/services/news-service";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const [articles, leagues] = await Promise.all([
    getPublishedArticles({ limit: 100 }),
    getLeagues(),
  ]);

  return [
    { url: baseUrl, lastModified: new Date() },
    { url: `${baseUrl}/pertandingan`, lastModified: new Date() },
    { url: `${baseUrl}/klasemen`, lastModified: new Date() },
    ...leagues.map((l) => ({
      url: `${baseUrl}/liga/${l.slug}`,
      lastModified: new Date(),
    })),
    ...articles.map((a) => ({
      url: `${baseUrl}/berita/${a.slug}`,
      lastModified: new Date(a.publishedAt),
    })),
  ];
}
