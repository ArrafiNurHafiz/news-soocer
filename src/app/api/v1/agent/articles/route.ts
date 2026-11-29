import { NextRequest, NextResponse } from "next/server";
import { and, count, eq, gte } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "@/db";
import {
  checkAgentRateLimit,
  extractBearerToken,
  isTestLikeTitle,
  verifyAgentApiKey,
} from "@/lib/auth/guards";
import { hashSourceUrl, htmlToParagraphs, slugifyTitle, stripHtml } from "@/services/rss-aggregator";

const createAgentArticleSchema = z.object({
  title: z.string().trim().min(5).max(200),
  excerpt: z.string().trim().min(10).max(500),
  content: z.string().trim().min(20),
  imageUrl: z.string().url().optional(),
  sourceUrl: z.string().url().optional(),
  status: z.enum(["published"]).default("published"),
});

export async function POST(req: NextRequest) {
  if (!verifyAgentApiKey(req.headers.get("authorization"))) {
    return NextResponse.json(
      { error: "Unauthorized", code: "INVALID_AGENT_KEY" },
      { status: 401 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = createAgentArticleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request body", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  if (isTestLikeTitle(parsed.data.title)) {
    return NextResponse.json(
      {
        error: "Judul artikel terindikasi konten tes/dummy dan ditolak untuk tayang publik.",
        code: "TEST_CONTENT_REJECTED",
      },
      { status: 422 }
    );
  }

  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const token = extractBearerToken(req.headers.get("authorization")) ?? "default";
  const inMemoryLimit = checkAgentRateLimit(token, 20);
  if (!inMemoryLimit.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded: max 20 articles per hour", code: "RATE_LIMIT_EXCEEDED" },
      { status: 429 }
    );
  }

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const sourceUrlHash = hashSourceUrl(parsed.data.sourceUrl ?? parsed.data.title);

  try {
    const existing = await db
      .select({ slug: schema.articles.slug })
      .from(schema.articles)
      .where(eq(schema.articles.sourceUrlHash, sourceUrlHash))
      .limit(1);

    if (existing[0]) {
      return NextResponse.json(
        {
          ok: true,
          slug: existing[0].slug,
          url: `${siteUrl}/berita/${existing[0].slug}`,
          duplicate: true,
        },
        { status: 200 }
      );
    }

    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const [{ total: recentCount }] = await db
      .select({ total: count() })
      .from(schema.articles)
      .where(
        and(
          eq(schema.articles.sourceName, "AI Agent"),
          gte(schema.articles.createdAt, oneHourAgo)
        )
      );

    if (recentCount >= 20) {
      return NextResponse.json(
        { error: "Rate limit exceeded: max 20 articles per hour", code: "RATE_LIMIT_EXCEEDED" },
        { status: 429 }
      );
    }

    let slug = slugifyTitle(parsed.data.title, sourceUrlHash.slice(0, 6));
    const slugConflict = await db
      .select({ id: schema.articles.id })
      .from(schema.articles)
      .where(eq(schema.articles.slug, slug))
      .limit(1);

    if (slugConflict[0]) {
      slug = slugifyTitle(parsed.data.title, `${sourceUrlHash.slice(0, 4)}-${Date.now().toString(36)}`);
    }

    const canonicalSourceUrl = parsed.data.sourceUrl ?? `${siteUrl}/berita/${slug}`;

    await db.insert(schema.articles).values({
      slug,
      title: parsed.data.title,
      excerpt: stripHtml(parsed.data.excerpt),
      content: htmlToParagraphs(parsed.data.content),
      imageUrl: parsed.data.imageUrl ?? null,
      sourceName: "AI Agent",
      sourceUrl: canonicalSourceUrl,
      sourceUrlHash,
      status: parsed.data.status,
      isHeadline: false,
      publishedAt: new Date(),
    });

    return NextResponse.json(
      {
        ok: true,
        slug,
        url: `${siteUrl}/berita/${slug}`,
        duplicate: false,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Failed to save article" }, { status: 500 });
  }
}
