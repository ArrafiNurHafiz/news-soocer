import type { MatchView } from "@/services/match-service";

export function MatchScoreCard({ match }: { match: MatchView }) {
  const isLive = match.status === "LIVE";
  const isFinished = match.status === "FINISHED";
  const kickoff = new Date(match.kickoffAt).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      className="rounded-[10px] border p-3 text-sm"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-default)",
      }}
    >
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span style={{ color: "var(--text-muted)" }}>{match.leagueName}</span>
        {isLive ? (
          <span
            className="inline-flex items-center gap-1 rounded-[6px] px-1.5 py-0.5 font-semibold text-white"
            style={{ backgroundColor: "var(--accent-live)" }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
            LIVE
          </span>
        ) : (
          <span className="font-medium" style={{ color: "var(--text-secondary)" }}>
            {isFinished ? "FT" : `${kickoff} WIB`}
          </span>
        )}
      </div>
      <div className="space-y-1 font-medium">
        <div className="flex items-center justify-between">
          <span>{match.homeTeam}</span>
          <span className="tabular-nums font-bold">{match.homeScore ?? "-"}</span>
        </div>
        <div className="flex items-center justify-between">
          <span>{match.awayTeam}</span>
          <span className="tabular-nums font-bold">{match.awayScore ?? "-"}</span>
        </div>
      </div>
    </div>
  );
}
