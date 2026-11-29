import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";

const createRssSchema = z.object({
  name: z.string().trim().min(2).max(100),
  feedUrl: z.string().url(),
  defaultLeagueId: z.number().int().positive().optional(),
  autoPublish: z.boolean().default(true),
});

export async function GET() {
  const admin = await requireAdmin();
  if (!admin.ok) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const db = getDb();
  if (!db) {
    return NextResponse.json({ ok: true, sources: [] });
  }
  const rows = await db.select().from(schema.rssSources);
  return NextResponse.json({ ok: true, sources: rows });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin.ok) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const json = await req.json().catch(() => null);
  const parsed = createRssSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Input RSS tidak valid", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }
  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: "Database belum dikonfigurasi" }, { status: 503 });
  }

  const [created] = await db
    .insert(schema.rssSources)
    .values({
      name: parsed.data.name,
      feedUrl: parsed.data.feedUrl,
      defaultLeagueId: parsed.data.defaultLeagueId ?? null,
      autoPublish: parsed.data.autoPublish,
      isActive: true,
    })
    .returning();

  return NextResponse.json({ ok: true, source: created }, { status: 201 });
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
  await db.delete(schema.rssSources).where(eq(schema.rssSources.id, id));
  return NextResponse.json({ ok: true });
}
