import { NextResponse } from "next/server";
import { buildRssXml, getAgentCandidates } from "@/services/agent-feed";

export const dynamic = "force-dynamic";

export async function GET() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://berita.rapydev.my.id";
  const siteName = process.env.NEXT_PUBLIC_SITE_NAME ?? "Raps News";
  const items = await getAgentCandidates(20);
  const xml = buildRssXml(items, siteUrl, siteName);

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "s-maxage=300, stale-while-revalidate=600",
    },
  });
}
