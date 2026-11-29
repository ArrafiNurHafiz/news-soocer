import { and, desc, eq, ilike, or } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { SEED_ARTICLES, SEED_LEAGUES } from "@/db/seed-data";

export interface ArticleView {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  imageUrl: string | null;
  sourceName: string;
  sourceUrl: string;
  leagueSlug: string;
  leagueName: string;
  isHeadline: boolean;
  publishedAt: string;
}

export interface LeagueView {
  id: number;
  name: string;
  slug: string;
  country: string;
}

export async function getLeagues(): Promise<LeagueView[]> {
  const db = getDb();
  if (!db) {
    return SEED_LEAGUES.map(({ id, name, slug, country }) => ({ id, name, slug, country }));
  }
  const rows = await db.select().from(schema.leagues);
  if (rows.length === 0) {
    return SEED_LEAGUES.map(({ id, name, slug, country }) => ({ id, name, slug, country }));
  }
  return rows.map(({ id, name, slug, country }) => ({ id, name, slug, country }));
}

export async function getPublishedArticles(options?: {
  leagueSlug?: string;
  query?: string;
  limit?: number;
}): Promise<ArticleView[]> {
  const limit = options?.limit ?? 20;
  const db = getDb();

  if (!db) {
    let items = [...SEED_ARTICLES];
    if (options?.leagueSlug) {
      items = items.filter((a) => a.leagueSlug === options.leagueSlug);
    }
    if (options?.query) {
      const q = options.query.toLowerCase();
      items = items.filter(
        (a) => a.title.toLowerCase().includes(q) || a.excerpt.toLowerCase().includes(q)
      );
    }
    return items.slice(0, limit);
  }

  const conditions = [eq(schema.articles.status, "published")];
  if (options?.leagueSlug) {
    conditions.push(eq(schema.leagues.slug, options.leagueSlug));
  }
  if (options?.query) {
    const pattern = `%${options.query}%`;
    const searchCond = or(
      ilike(schema.articles.title, pattern),
      ilike(schema.articles.excerpt, pattern)
    );
    if (searchCond) conditions.push(searchCond);
  }

  const rows = await db
    .select({
      id: schema.articles.id,
      slug: schema.articles.slug,
      title: schema.articles.title,
      excerpt: schema.articles.excerpt,
      content: schema.articles.content,
      imageUrl: schema.articles.imageUrl,
      sourceName: schema.articles.sourceName,
      sourceUrl: schema.articles.sourceUrl,
      isHeadline: schema.articles.isHeadline,
      publishedAt: schema.articles.publishedAt,
      leagueSlug: schema.leagues.slug,
      leagueName: schema.leagues.name,
    })
    .from(schema.articles)
    .leftJoin(schema.leagues, eq(schema.articles.leagueId, schema.leagues.id))
    .where(and(...conditions))
    .orderBy(desc(schema.articles.publishedAt))
    .limit(limit);

  if (rows.length === 0 && !options?.query && !options?.leagueSlug) {
    return SEED_ARTICLES.slice(0, limit);
  }

  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    title: r.title,
    excerpt: r.excerpt,
    content: r.content,
    imageUrl: r.imageUrl,
    sourceName: r.sourceName,
    sourceUrl: r.sourceUrl,
    leagueSlug: r.leagueSlug ?? "umum",
    leagueName: r.leagueName ?? "Sepakbola",
    isHeadline: r.isHeadline,
    publishedAt: r.publishedAt.toISOString(),
  }));
}

export async function getArticleBySlug(slug: string): Promise<ArticleView | null> {
  const db = getDb();
  if (!db) {
    return SEED_ARTICLES.find((a) => a.slug === slug) ?? null;
  }

  const rows = await db
    .select({
      id: schema.articles.id,
      slug: schema.articles.slug,
      title: schema.articles.title,
      excerpt: schema.articles.excerpt,
      content: schema.articles.content,
      imageUrl: schema.articles.imageUrl,
      sourceName: schema.articles.sourceName,
      sourceUrl: schema.articles.sourceUrl,
      isHeadline: schema.articles.isHeadline,
      publishedAt: schema.articles.publishedAt,
      leagueSlug: schema.leagues.slug,
      leagueName: schema.leagues.name,
    })
    .from(schema.articles)
    .leftJoin(schema.leagues, eq(schema.articles.leagueId, schema.leagues.id))
    .where(and(eq(schema.articles.slug, slug), eq(schema.articles.status, "published")))
    .limit(1);

  if (!rows[0]) {
    return SEED_ARTICLES.find((a) => a.slug === slug) ?? null;
  }

  const r = rows[0];
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    excerpt: r.excerpt,
    content: r.content,
    imageUrl: r.imageUrl,
    sourceName: r.sourceName,
    sourceUrl: r.sourceUrl,
    leagueSlug: r.leagueSlug ?? "umum",
    leagueName: r.leagueName ?? "Sepakbola",
    isHeadline: r.isHeadline,
    publishedAt: r.publishedAt.toISOString(),
  };
}
