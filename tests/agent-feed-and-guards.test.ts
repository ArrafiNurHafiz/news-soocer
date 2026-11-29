import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { verifyAgentApiKey, verifyCronSecret } from "@/lib/auth/guards";
import { buildRssXml, getAgentCandidates, getAgentMatchContext } from "@/services/agent-feed";

describe("auth guards & agent feed integration", () => {
  const prevAgentKey = process.env.AGENT_API_KEY;
  const prevCronSecret = process.env.CRON_SECRET;
  const prevDbUrl = process.env.DATABASE_URL;

  beforeEach(() => {
    process.env.AGENT_API_KEY = "test-agent-secret-123";
    process.env.CRON_SECRET = "test-cron-secret-456";
    delete process.env.DATABASE_URL;
  });

  afterEach(() => {
    process.env.AGENT_API_KEY = prevAgentKey;
    process.env.CRON_SECRET = prevCronSecret;
    if (prevDbUrl) process.env.DATABASE_URL = prevDbUrl;
  });

  it("validates AGENT_API_KEY with Bearer token and rejects invalid/missing", () => {
    expect(verifyAgentApiKey("Bearer test-agent-secret-123")).toBe(true);
    expect(verifyAgentApiKey("Bearer wrong-key")).toBe(false);
    expect(verifyAgentApiKey(null)).toBe(false);
  });

  it("validates CRON_SECRET with Bearer token and rejects invalid", () => {
    expect(verifyCronSecret("Bearer test-cron-secret-456")).toBe(true);
    expect(verifyCronSecret("Bearer bad")).toBe(false);
  });

  it("returns empty candidates & context when DB is not configured and builds valid RSS XML", async () => {
    const [candidates, context] = await Promise.all([
      getAgentCandidates(3),
      getAgentMatchContext(),
    ]);
    expect(candidates).toEqual([]);
    expect(context).toEqual({
      top_standings: [],
      upcoming_matches: [],
      recent_results: [],
    });

    const xml = buildRssXml(
      [
        {
          id: "hash-1",
          source: "Antara",
          url: "https://berita.rapydev.my.id/berita/timnas-indonesia",
          title: "Timnas Indonesia Siap Bertanding",
          body: "Skuad Garuda menjalani persiapan resmi.",
          image_url: null,
          league: "Liga 1 Indonesia",
          fetched_at: "2026-11-29T03:00:00.000Z",
        },
      ],
      "https://berita.rapydev.my.id",
      "Raps News"
    );
    expect(xml).toContain("<rss version=\"2.0\">");
    expect(xml).toContain("<title>Raps News</title>");
    expect(xml).toContain("<item>");
  });
});
