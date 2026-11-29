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
