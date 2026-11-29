import { NextRequest, NextResponse } from "next/server";
import { verifyAgentApiKey } from "@/lib/auth/guards";
import { getAgentCandidates } from "@/services/agent-feed";

export async function GET(req: NextRequest) {
  if (!verifyAgentApiKey(req.headers.get("authorization"))) {
    return NextResponse.json(
      { error: "Unauthorized", code: "INVALID_AGENT_KEY" },
      { status: 401 }
    );
  }

  const limitParam = Number(req.nextUrl.searchParams.get("limit") ?? "10");
  const limit = Number.isFinite(limitParam) ? limitParam : 10;
  const candidates = await getAgentCandidates(limit);

  return NextResponse.json({
    ok: true,
    count: candidates.length,
    candidates,
  });
}
