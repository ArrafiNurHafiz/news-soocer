import crypto from "crypto";
import { XMLParser } from "fast-xml-parser";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";

export interface ParsedRssItem {
  title: string;
  link: string;
  excerpt: string;
  content: string;
  imageUrl: string | null;
  publishedAt: Date;
}

export function stripHtml(input: string): string {
  return input
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function htmlToParagraphs(input: string): string {
  return input
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<\s*br\s*\/?>/gi, "\n")
    .replace(/<\/\s*(p|div|li|h[1-6]|blockquote)\s*>/gi, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .split(/\n+/)
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .filter(Boolean)
    .join("\n\n");
}

export function hashSourceUrl(url: string): string {
  return crypto.createHash("md5").update(url.trim()).digest("hex");
}

export function slugifyTitle(title: string, suffix?: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
  return suffix ? `${base}-${suffix}` : base;
}

export function parseRssXml(xmlText: string): ParsedRssItem[] {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
  });
  const parsed = parser.parse(xmlText);
  const rawItems = parsed?.rss?.channel?.item ?? parsed?.feed?.entry ?? [];
  const items = Array.isArray(rawItems) ? rawItems : [rawItems];

  const results: ParsedRssItem[] = [];
  for (const item of items) {
    if (!item) continue;
    const title = stripHtml(String(item.title?.["#text"] ?? item.title ?? ""));
    const link = String(
      item.link?.["@_href"] ?? item.link ?? item.guid?.["#text"] ?? item.guid ?? ""
    ).trim();
    if (!title || !link) continue;

    const rawDesc = String(item.description ?? item.summary ?? "");
    const rawContent = String(item["content:encoded"] ?? item.content ?? rawDesc);
    const cleanText = stripHtml(rawContent || rawDesc);
    const excerpt = cleanText.slice(0, 220) + (cleanText.length > 220 ? "..." : "");

    const enclosureUrl = item.enclosure?.["@_url"] ?? item["media:content"]?.["@_url"] ?? null;
    const pubStr = String(item.pubDate ?? item.published ?? item.updated ?? "");
    const pubDate = pubStr && !Number.isNaN(Date.parse(pubStr)) ? new Date(pubStr) : new Date();

    results.push({
      title,
      link,
      excerpt: excerpt || title,
      content: cleanText || title,
      imageUrl: typeof enclosureUrl === "string" ? enclosureUrl : null,
      publishedAt: pubDate,
    });
  }
  return results;
}

export async function runRssAggregation(): Promise<{
  feedsProcessed: number;
  articlesInserted: number;
  errors: string[];
}> {
  const db = getDb();
  if (!db) {
    return { feedsProcessed: 0, articlesInserted: 0, errors: ["DATABASE_URL not configured"] };
  }

  const sources = await db
    .select()
    .from(schema.rssSources)
    .where(eq(schema.rssSources.isActive, true));

  let articlesInserted = 0;
  const errors: string[] = [];

  for (const src of sources) {
    try {
      const res = await fetch(src.feedUrl, {
        headers: { "User-Agent": "GarudaEropaBolaBot/1.0" },
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) {
        errors.push(`${src.name}: HTTP ${res.status}`);
        continue;
      }
      const xml = await res.text();
      const items = parseRssXml(xml).slice(0, 10);

      for (const item of items) {
        const urlHash = hashSourceUrl(item.link);
        const existing = await db
          .select({ id: schema.articles.id })
          .from(schema.articles)
          .where(eq(schema.articles.sourceUrlHash, urlHash))
          .limit(1);

        if (existing.length > 0) continue;

        const slug = slugifyTitle(item.title, urlHash.slice(0, 6));
        await db.insert(schema.articles).values({
          slug,
          title: item.title,
          excerpt: item.excerpt,
          content: item.content,
          imageUrl: item.imageUrl,
          sourceName: src.name,
          sourceUrl: item.link,
          sourceUrlHash: urlHash,
          leagueId: src.defaultLeagueId,
          status: "draft",
          isHeadline: false,
          publishedAt: item.publishedAt,
        });
        articlesInserted += 1;
      }

      await db
        .update(schema.rssSources)
        .set({ lastFetchedAt: new Date() })
        .where(eq(schema.rssSources.id, src.id));
    } catch (err) {
      errors.push(`${src.name}: ${err instanceof Error ? err.message : "Unknown error"}`);
    }
  }

  await db.insert(schema.cronLogs).values({
    jobName: "aggregate_rss",
    status: errors.length === 0 ? "success" : articlesInserted > 0 ? "partial" : "failed",
    itemsProcessed: articlesInserted,
    errorMessage: errors.length > 0 ? errors.join(" | ") : null,
  });

  return { feedsProcessed: sources.length, articlesInserted, errors };
}
