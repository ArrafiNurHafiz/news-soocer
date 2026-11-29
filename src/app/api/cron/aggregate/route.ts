import { NextRequest, NextResponse } from "next/server";
import { verifyCronSecret } from "@/lib/auth/guards";
import { runRssAggregation } from "@/services/rss-aggregator";

export async function GET(req: NextRequest) {
  if (!verifyCronSecret(req.headers.get("authorization"))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const result = await runRssAggregation();
  return NextResponse.json({ ok: true, ...result });
}

export async function POST(req: NextRequest) {
  return GET(req);
}
