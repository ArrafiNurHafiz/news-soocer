import { desc, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import type { StandingRow } from "@/db/schema";
import { getMatches, type MatchView } from "@/services/match-service";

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

export interface AgentContext {
  top_standings: Array<{ league: string; slug: string; top5: StandingRow[] }>;
  upcoming_matches: MatchView[];
  recent_results: MatchView[];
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
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://berita.rapydev.my.id").replace(/\/$/, "");
  const db = getDb();
  if (!db) return [];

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

export async function getAgentMatchContext(): Promise<AgentContext> {
  const db = getDb();
  if (!db) {
    return { top_standings: [], upcoming_matches: [], recent_results: [] };
  }

  const [standingRows, allMatches] = await Promise.all([
    db
      .select({
        league: schema.leagues.name,
        slug: schema.leagues.slug,
        payloadJson: schema.standingsCache.payloadJson,
      })
      .from(schema.standingsCache)
      .innerJoin(schema.leagues, eq(schema.standingsCache.leagueId, schema.leagues.id))
      .orderBy(desc(schema.standingsCache.updatedAt)),
    getMatches(),
  ]);

  const seenSlugs = new Set<string>();
  const top_standings: AgentContext["top_standings"] = [];
  for (const row of standingRows) {
    if (seenSlugs.has(row.slug)) continue;
    seenSlugs.add(row.slug);
    top_standings.push({
      league: row.league,
      slug: row.slug,
      top5: row.payloadJson.slice(0, 5),
    });
  }

  const upcoming_matches = allMatches
    .filter((m) => m.status === "SCHEDULED")
    .sort((a, b) => Date.parse(a.kickoffAt) - Date.parse(b.kickoffAt))
    .slice(0, 5);

  const recent_results = allMatches
    .filter((m) => m.status === "FINISHED")
    .sort((a, b) => Date.parse(b.kickoffAt) - Date.parse(a.kickoffAt))
    .slice(0, 5);

  return { top_standings, upcoming_matches, recent_results };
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
  <description>Portal Berita Sepakbola Liga Indonesia &amp; Eropa — Real &amp; Realtime</description>
  <language>id-ID</language>
${itemXml}
</channel>
</rss>`;
}
