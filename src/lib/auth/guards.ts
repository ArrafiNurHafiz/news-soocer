import crypto from "crypto";

export function timingSafeTokenMatch(provided: string | null | undefined, expected: string | undefined): boolean {
  if (!provided || !expected) return false;
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function extractBearerToken(authHeader: string | null): string | null {
  if (!authHeader) return null;
  const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
  return match ? match[1].trim() : null;
}

export function verifyAgentApiKey(authHeader: string | null): boolean {
  const token = extractBearerToken(authHeader);
  return timingSafeTokenMatch(token, process.env.AGENT_API_KEY);
}

export function verifyCronSecret(authHeader: string | null): boolean {
  const token = extractBearerToken(authHeader);
  return timingSafeTokenMatch(token, process.env.CRON_SECRET);
}

const TEST_TITLE_PATTERN = /\b(tes|test|dummy|contoh)\b/i;

export function isTestLikeTitle(title: string): boolean {
  return TEST_TITLE_PATTERN.test(title);
}

const AGENT_RATE_WINDOW_MS = 60 * 60 * 1000;
const agentPublishTimestamps = new Map<string, number[]>();

export function checkAgentRateLimit(
  apiKey: string,
  maxPerHour = 20,
  now = Date.now()
): { allowed: boolean; remaining: number } {
  const keyHash = crypto.createHash("sha256").update(apiKey).digest("hex");
  const cutoff = now - AGENT_RATE_WINDOW_MS;
  const recent = (agentPublishTimestamps.get(keyHash) ?? []).filter((ts) => ts > cutoff);

  if (recent.length >= maxPerHour) {
    agentPublishTimestamps.set(keyHash, recent);
    return { allowed: false, remaining: 0 };
  }

  recent.push(now);
  agentPublishTimestamps.set(keyHash, recent);
  return { allowed: true, remaining: maxPerHour - recent.length };
}
