import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { verifyAgentApiKey, verifyCronSecret } from "@/lib/auth/guards";
import { buildRssXml, getAgentCandidates } from "@/services/agent-feed";

describe("auth guards & agent feed integration", () => {
  const prevAgentKey = process.env.AGENT_API_KEY;
  const prevCronSecret = process.env.CRON_SECRET;

  beforeEach(() => {
    process.env.AGENT_API_KEY = "test-agent-secret-123";
    process.env.CRON_SECRET = "test-cron-secret-456";
  });

  afterEach(() => {
    process.env.AGENT_API_KEY = prevAgentKey;
    process.env.CRON_SECRET = prevCronSecret;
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

  it("returns hermes-wb compatible candidates and valid RSS XML", async () => {
    const candidates = await getAgentCandidates(3);
    expect(candidates.length).toBeGreaterThan(0);
    expect(candidates[0]).toHaveProperty("id");
    expect(candidates[0]).toHaveProperty("source");
    expect(candidates[0]).toHaveProperty("url");
    expect(candidates[0]).toHaveProperty("title");
    expect(candidates[0]).toHaveProperty("body");
    expect(candidates[0]).toHaveProperty("fetched_at");

    const xml = buildRssXml(candidates, "https://bola.vercel.app", "Garuda & Eropa Bola");
    expect(xml).toContain("<rss version=\"2.0\">");
    expect(xml).toContain("Garuda &amp; Eropa Bola");
    expect(xml).toContain("<item>");
  });
});
