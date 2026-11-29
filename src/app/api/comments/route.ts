import { NextRequest, NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "@/db";
import { auth } from "@/lib/auth";

const createCommentSchema = z.object({
  articleId: z.number().int().positive(),
  body: z.string().trim().min(2).max(1000),
});

export async function GET(req: NextRequest) {
  const articleId = Number(req.nextUrl.searchParams.get("articleId"));
  if (!Number.isInteger(articleId) || articleId <= 0) {
    return NextResponse.json({ error: "articleId tidak valid" }, { status: 400 });
  }

  const db = getDb();
  if (!db) {
    return NextResponse.json({ ok: true, comments: [] });
  }

  const rows = await db
    .select({
      id: schema.comments.id,
      body: schema.comments.body,
      createdAt: schema.comments.createdAt,
      authorName: schema.users.name,
      authorImage: schema.users.image,
    })
    .from(schema.comments)
    .innerJoin(schema.users, eq(schema.comments.userId, schema.users.id))
    .where(and(eq(schema.comments.articleId, articleId), eq(schema.comments.status, "visible")))
    .orderBy(desc(schema.comments.createdAt))
    .limit(50);

  return NextResponse.json({ ok: true, comments: rows });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  const user = session?.user as { dbUserId?: number; email?: string } | undefined;
  if (!user?.dbUserId) {
    return NextResponse.json({ error: "Silakan login untuk berkomentar" }, { status: 401 });
  }

  const json = await req.json().catch(() => null);
  const parsed = createCommentSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Input komentar tidak valid", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: "Database belum dikonfigurasi" }, { status: 503 });
  }

  const [created] = await db
    .insert(schema.comments)
    .values({
      articleId: parsed.data.articleId,
      userId: user.dbUserId,
      body: parsed.data.body,
      status: "visible",
    })
    .returning();

  return NextResponse.json({ ok: true, comment: created }, { status: 201 });
}
