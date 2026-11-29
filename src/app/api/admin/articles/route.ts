import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { hashSourceUrl, slugifyTitle } from "@/services/rss-aggregator";

const createArticleSchema = z.object({
  title: z.string().trim().min(5).max(200),
  excerpt: z.string().trim().min(10).max(500),
  content: z.string().trim().min(20),
  imageUrl: z.string().url().optional().or(z.literal("")),
  leagueId: z.number().int().positive().optional(),
  status: z.enum(["draft", "published", "archived"]).default("published"),
  isHeadline: z.boolean().default(false),
});

export async function GET() {
  const admin = await requireAdmin();
  if (!admin.ok) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const db = getDb();
  if (!db) {
    return NextResponse.json({ ok: true, articles: [] });
  }
  const rows = await db
    .select()
    .from(schema.articles)
    .orderBy(desc(schema.articles.createdAt))
    .limit(50);
  return NextResponse.json({ ok: true, articles: rows });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin.ok) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const json = await req.json().catch(() => null);
  const parsed = createArticleSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Input artikel tidak valid", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }
  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: "Database belum dikonfigurasi" }, { status: 503 });
  }

  const slug = slugifyTitle(parsed.data.title, Date.now().toString(36));
  const sourceUrl = `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/berita/${slug}`;

  const [created] = await db
    .insert(schema.articles)
    .values({
      slug,
      title: parsed.data.title,
      excerpt: parsed.data.excerpt,
      content: parsed.data.content,
      imageUrl: parsed.data.imageUrl || null,
      sourceName: "Redaksi",
      sourceUrl,
      sourceUrlHash: hashSourceUrl(sourceUrl),
      leagueId: parsed.data.leagueId ?? null,
      authorId: admin.userId ?? null,
      status: parsed.data.status,
      isHeadline: parsed.data.isHeadline,
    })
    .returning();

  return NextResponse.json({ ok: true, article: created }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin.ok) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
  }
  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: "Database belum dikonfigurasi" }, { status: 503 });
  }
  await db.delete(schema.articles).where(eq(schema.articles.id, id));
  return NextResponse.json({ ok: true });
}
