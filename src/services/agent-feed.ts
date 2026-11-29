import { desc, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { SEED_ARTICLES } from "@/db/seed-data";

export interface AgentCandidate {
  id: string;
  source: string;
  url: string;
  title: string;
  body: string;
  image_url: string | null;
  league: string;
  fetched_at: string;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function getAgentCandidates(limit = 10): Promise<AgentCandidate[]> {
  const safeLimit = Math.min(Math.max(limit, 1), 50);
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const db = getDb();

  if (!db) {
    return SEED_ARTICLES.slice(0, safeLimit).map((a) => ({
      id: `seed-${a.id}`,
      source: a.sourceName,
      url: `${siteUrl}/berita/${a.slug}`,
      title: a.title,
      body: a.content.slice(0, 6000),
      image_url: a.imageUrl,
      league: a.leagueName,
      fetched_at: a.publishedAt,
    }));
  }

  const rows = await db
    .select({
      id: schema.articles.id,
      slug: schema.articles.slug,
      title: schema.articles.title,
      content: schema.articles.content,
      imageUrl: schema.articles.imageUrl,
      sourceName: schema.articles.sourceName,
      sourceUrlHash: schema.articles.sourceUrlHash,
      publishedAt: schema.articles.publishedAt,
      leagueName: schema.leagues.name,
    })
    .from(schema.articles)
    .leftJoin(schema.leagues, eq(schema.articles.leagueId, schema.leagues.id))
    .where(eq(schema.articles.status, "published"))
    .orderBy(desc(schema.articles.publishedAt))
    .limit(safeLimit);

  return rows.map((row) => ({
    id: row.sourceUrlHash || `art-${row.id}`,
    source: row.sourceName,
    url: `${siteUrl}/berita/${row.slug}`,
    title: row.title,
    body: row.content.slice(0, 6000),
    image_url: row.imageUrl,
    league: row.leagueName ?? "Sepakbola",
    fetched_at: row.publishedAt.toISOString(),
  }));
}

export function buildRssXml(
  items: AgentCandidate[],
  siteUrl: string,
  siteName: string
): string {
  const cleanSiteUrl = siteUrl.replace(/\/$/, "");
  const itemXml = items
    .map(
      (item) => `  <item>
    <title>${escapeXml(item.title)}</title>
    <link>${escapeXml(item.url)}</link>
    <guid isPermaLink="true">${escapeXml(item.url)}</guid>
    <description>${escapeXml(item.body.slice(0, 400))}</description>
    <category>${escapeXml(item.league)}</category>
    <pubDate>${new Date(item.fetched_at).toUTCString()}</pubDate>
  </item>`
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
<channel>
  <title>${escapeXml(siteName)}</title>
  <link>${escapeXml(cleanSiteUrl)}</link>
  <description>Portal Berita Sepakbola Liga Indonesia &amp; Eropa</description>
  <language>id-ID</language>
${itemXml}
</channel>
</rss>`;
}
