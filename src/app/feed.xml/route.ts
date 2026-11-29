import { NextResponse } from "next/server";
import { buildRssXml, getAgentCandidates } from "@/services/agent-feed";

export const revalidate = 300;

export async function GET() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const siteName = process.env.NEXT_PUBLIC_SITE_NAME ?? "Garuda & Eropa Bola";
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
